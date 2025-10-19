'use client';

import { useState } from 'react';

interface SearchFormProps {
  onSearch: (params: SearchParams) => void;
  isLoading: boolean;
}

export interface SearchParams {
  keyword: string;
  period: '24h' | '7days' | '30days';
  regionCode: string;
  maxResults: number;
}

export default function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [keyword, setKeyword] = useState('');
  const [period, setPeriod] = useState<'24h' | '7days' | '30days'>('7days');
  const [regionCode, setRegionCode] = useState('JP');
  const [maxResults, setMaxResults] = useState(20);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ keyword, period, regionCode, maxResults });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold mb-6 text-center">
          急上昇YouTube動画探索
        </h1>

        <div className="space-y-4">
          {/* Keyword Input */}
          <div>
            <label htmlFor="keyword" className="block text-sm font-medium mb-2">
              キーワード（任意）
            </label>
            <input
              type="text"
              id="keyword"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="例: ゲーム実況、料理、音楽"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700"
              disabled={isLoading}
            />
          </div>

          {/* Period Selection */}
          <div>
            <label htmlFor="period" className="block text-sm font-medium mb-2">
              期間
            </label>
            <select
              id="period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as '24h' | '7days' | '30days')}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700"
              disabled={isLoading}
            >
              <option value="24h">過去24時間</option>
              <option value="7days">過去7日間</option>
              <option value="30days">過去30日間</option>
            </select>
          </div>

          {/* Region Selection */}
          <div>
            <label htmlFor="region" className="block text-sm font-medium mb-2">
              地域
            </label>
            <select
              id="region"
              value={regionCode}
              onChange={(e) => setRegionCode(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700"
              disabled={isLoading}
            >
              <option value="JP">日本</option>
              <option value="US">アメリカ</option>
              <option value="GB">イギリス</option>
              <option value="KR">韓国</option>
            </select>
          </div>

          {/* Max Results */}
          <div>
            <label htmlFor="maxResults" className="block text-sm font-medium mb-2">
              表示件数: {maxResults}件
            </label>
            <input
              type="range"
              id="maxResults"
              min="10"
              max="50"
              step="10"
              value={maxResults}
              onChange={(e) => setMaxResults(parseInt(e.target.value))}
              className="w-full"
              disabled={isLoading}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>10</span>
              <span>20</span>
              <span>30</span>
              <span>40</span>
              <span>50</span>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                検索中...
              </>
            ) : (
              '検索'
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
