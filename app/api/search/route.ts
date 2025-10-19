import { NextRequest, NextResponse } from 'next/server';
import type {
  YouTubeVideo,
  YouTubeSearchResponse,
  YouTubeVideosResponse,
  YouTubeChannelsResponse,
} from '@/app/types/youtube';
import { apiCache } from '@/app/lib/cache';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

// Period to publishedAfter mapping
const getPeriodFilter = (period: string): string => {
  const now = new Date();
  switch (period) {
    case '24h':
      now.setHours(now.getHours() - 24);
      break;
    case '7days':
      now.setDate(now.getDate() - 7);
      break;
    case '30days':
      now.setDate(now.getDate() - 30);
      break;
    default:
      now.setDate(now.getDate() - 7);
  }
  return now.toISOString();
};

export async function GET(request: NextRequest) {
  try {
    if (!YOUTUBE_API_KEY) {
      return NextResponse.json(
        { error: 'YouTube API key is not configured' },
        { status: 500 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const keyword = searchParams.get('keyword') || '';
    const period = searchParams.get('period') || '7days';
    const regionCode = searchParams.get('regionCode') || 'JP';
    const maxResults = Math.min(
      parseInt(searchParams.get('maxResults') || '20'),
      50
    );

    // Generate cache key from search parameters
    const cacheKey = `search:${keyword}:${period}:${regionCode}:${maxResults}`;

    // Check cache first
    const cachedData = apiCache.get<{ videos: YouTubeVideo[] }>(cacheKey);
    if (cachedData) {
      return NextResponse.json(cachedData);
    }

    const publishedAfter = getPeriodFilter(period);

    // Step 1: Search for videos
    const searchUrl = new URL(`${YOUTUBE_API_BASE}/search`);
    searchUrl.searchParams.append('part', 'snippet');
    searchUrl.searchParams.append('type', 'video');
    searchUrl.searchParams.append('maxResults', maxResults.toString());
    searchUrl.searchParams.append('order', 'viewCount');
    searchUrl.searchParams.append('publishedAfter', publishedAfter);
    searchUrl.searchParams.append('regionCode', regionCode);
    searchUrl.searchParams.append('key', YOUTUBE_API_KEY);

    if (keyword) {
      searchUrl.searchParams.append('q', keyword);
    }

    const searchResponse = await fetch(searchUrl.toString());
    if (!searchResponse.ok) {
      throw new Error(`YouTube Search API error: ${searchResponse.statusText}`);
    }

    const searchData: YouTubeSearchResponse = await searchResponse.json();

    if (!searchData.items || searchData.items.length === 0) {
      return NextResponse.json({ videos: [] });
    }

    // Extract video IDs and channel IDs
    const videoIds = searchData.items.map((item) => item.id.videoId);
    const channelIds = [...new Set(searchData.items.map((item) => item.snippet.channelId))];

    // Step 2: Get video statistics (viewCount)
    const videosUrl = new URL(`${YOUTUBE_API_BASE}/videos`);
    videosUrl.searchParams.append('part', 'statistics');
    videosUrl.searchParams.append('id', videoIds.join(','));
    videosUrl.searchParams.append('key', YOUTUBE_API_KEY);

    const videosResponse = await fetch(videosUrl.toString());
    if (!videosResponse.ok) {
      throw new Error(`YouTube Videos API error: ${videosResponse.statusText}`);
    }

    const videosData: YouTubeVideosResponse = await videosResponse.json();

    // Step 3: Get channel statistics (subscriberCount)
    const channelsUrl = new URL(`${YOUTUBE_API_BASE}/channels`);
    channelsUrl.searchParams.append('part', 'statistics');
    channelsUrl.searchParams.append('id', channelIds.join(','));
    channelsUrl.searchParams.append('key', YOUTUBE_API_KEY);

    const channelsResponse = await fetch(channelsUrl.toString());
    if (!channelsResponse.ok) {
      throw new Error(`YouTube Channels API error: ${channelsResponse.statusText}`);
    }

    const channelsData: YouTubeChannelsResponse = await channelsResponse.json();

    // Create a map for quick lookup
    const videoStatsMap = new Map(
      videosData.items.map((item) => [item.id, item.statistics])
    );
    const channelStatsMap = new Map(
      channelsData.items.map((item) => [item.id, item.statistics])
    );

    // Step 4: Combine data and calculate impact ratio
    const videos: YouTubeVideo[] = searchData.items.map((item) => {
      const videoStats = videoStatsMap.get(item.id.videoId);
      const channelStats = channelStatsMap.get(item.snippet.channelId);

      const viewCount = parseInt(videoStats?.viewCount || '0');
      const subscriberCount = parseInt(channelStats?.subscriberCount || '1000');

      // Calculate impact ratio: viewCount / max(subscriberCount, 1000)
      const impactRatio = viewCount / Math.max(subscriberCount, 1000);

      return {
        id: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnailUrl: item.snippet.thumbnails.high.url,
        channelId: item.snippet.channelId,
        channelTitle: item.snippet.channelTitle,
        publishedAt: item.snippet.publishedAt,
        viewCount,
        subscriberCount,
        impactRatio,
      };
    });

    // Sort by impact ratio (highest first)
    videos.sort((a, b) => b.impactRatio - a.impactRatio);

    const response = { videos };

    // Store in cache
    apiCache.set(cacheKey, response);

    return NextResponse.json(response);
  } catch (error) {
    console.error('YouTube API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
