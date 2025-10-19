'use client';

import { useState } from 'react';
import SearchForm, { type SearchParams } from './components/SearchForm';
import VideoCard from './components/VideoCard';
import type { YouTubeVideo } from './types/youtube';

export default function Home() {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (params: SearchParams) => {
    setIsLoading(true);
    setError(null);
    setVideos([]);

    try {
      const searchParams = new URLSearchParams({
        keyword: params.keyword,
        period: params.period,
        regionCode: params.regionCode,
        maxResults: params.maxResults.toString(),
      });

      const response = await fetch(`/api/search?${searchParams.toString()}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch videos');
      }

      const data = await response.json();
      setVideos(data.videos || []);

      if (!data.videos || data.videos.length === 0) {
        setError('検索結果が見つかりませんでした。キーワードや条件を変更してみてください。');
      }
    } catch (err) {
      console.error('Search error:', err);
      setError(
        err instanceof Error
          ? err.message
          : '検索中にエラーが発生しました。もう一度お試しください。'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Search Form */}
        <SearchForm onSearch={handleSearch} isLoading={isLoading} />

        {/* Error Message */}
        {error && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <p>{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Results Info */}
        {videos.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-blue-100 dark:bg-blue-900/30 border border-blue-400 dark:border-blue-700 text-blue-700 dark:text-blue-400 px-4 py-3 rounded-lg">
              <p className="text-sm">
                <span className="font-semibold">{videos.length}件</span> の動画が見つかりました（スコア順）
              </p>
            </div>
          </div>
        )}

        {/* Video Grid */}
        {videos.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && videos.length === 0 && !error && (
          <div className="max-w-4xl mx-auto text-center py-12">
            <svg
              className="mx-auto h-16 w-16 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-gray-100">
              検索を開始してください
            </h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              上のフォームから条件を設定して、急上昇している動画を探しましょう
            </p>
          </div>
        )}

        {/* Footer */}
        <footer className="max-w-4xl mx-auto pt-8 border-t border-gray-200 dark:border-gray-700">
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            <p>
              このサービスは YouTube Data API v3 を使用しています
            </p>
            <p className="mt-2">
              スコア = 再生数 ÷ 登録者数（最小1000）
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
