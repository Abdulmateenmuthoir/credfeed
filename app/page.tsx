'use client';

import { useState, useEffect } from 'react';
import { useEthosScore } from '@/hooks/useEthosScore';

// Mock data - replace with real data source
const MOCK_POSTS = [
  {
    id: 1,
    author: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1',
    title: 'The Future of Decentralized Identity',
    content: 'Decentralized identity systems are revolutionizing how we think about online reputation...',
    timestamp: '2 hours ago',
    comments: [
      {
        id: 101,
        author: '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
        content: 'Great insights! This aligns with what we\'re seeing in the DAO space.',
      },
      {
        id: 102,
        author: '0x9c8ff314C9Bc7F6e59A9d9225Fb22946427eDC03',
        content: 'Interesting perspective on identity.',
      },
    ],
  },
  {
    id: 2,
    author: '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed',
    title: 'Building Trust in Web3 Communities',
    content: 'Trust and reputation are the cornerstones of successful decentralized communities...',
    timestamp: '5 hours ago',
    comments: [
      {
        id: 201,
        author: '0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359',
        content: 'This is exactly what we need!',
      },
    ],
  },
  {
    id: 3,
    author: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    title: 'Reputation Systems: A Comparative Analysis',
    content: 'Comparing traditional reputation systems with blockchain-based alternatives...',
    timestamp: '1 day ago',
    comments: [
      {
        id: 301,
        author: '0x2c7536E3605D9C16a7a3D7b1898e529396a65c23',
        content: 'Comprehensive breakdown.',
      },
      {
        id: 302,
        author: '0x0F4a10A4f46c288Cea365fcf45cCcf0cA6d186dF',
        content: 'Would love to see more data on this.',
      },
    ],
  },
];

// Score thresholds for reputation badges
const REPUTATION_LEVELS = {
  LOW: { min: 0, max: 1199, label: 'Low', color: 'text-red-600 bg-red-50' },
  NEUTRAL: { min: 1200, max: 1399, label: 'Neutral', color: 'text-gray-600 bg-gray-50' },
  TRUSTED: { min: 1400, max: 2800, label: 'Trusted', color: 'text-green-600 bg-green-50' },
};

function getReputationBadge(score: number) {
  if (score >= REPUTATION_LEVELS.TRUSTED.min) return { ...REPUTATION_LEVELS.TRUSTED };
  if (score >= REPUTATION_LEVELS.NEUTRAL.min) return { ...REPUTATION_LEVELS.NEUTRAL };
  return { ...REPUTATION_LEVELS.LOW };
}

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

interface Comment {
  id: number;
  author: string;
  content: string;
}

function CommentComponent({ comment, threshold }: { comment: Comment; threshold: number }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // ===== ETHOS INTEGRATION: Fetch credibility score for comment author =====
  const { score, loading } = useEthosScore(comment.author);
  
  // Determine if comment should be collapsed based on threshold
  const isLowCredibility = score !== null && score < threshold;
  const badge = score !== null ? getReputationBadge(score) : null;

  if (loading) {
    return (
      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 animate-pulse">
        <div className="h-4 bg-gray-300 rounded w-1/4 mb-2"></div>
        <div className="h-3 bg-gray-300 rounded w-3/4"></div>
      </div>
    );
  }

  // ===== LOW-CREDIBILITY COMMENT UI: Collapsed by default =====
  if (isLowCredibility && !isExpanded) {
    return (
      <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
        <button
          onClick={() => setIsExpanded(true)}
          className="text-sm text-yellow-700 hover:text-yellow-900 font-medium"
        >
          ⚠️ Low-credibility comment hidden (Score: {score}) — Click to reveal
        </button>
      </div>
    );
  }

  return (
    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm font-mono text-gray-600">
          {shortenAddress(comment.author)}
        </span>
        {badge && (
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.color}`}>
            {badge.label}
          </span>
        )}
        <span className="text-xs text-gray-500">Score: {score}</span>
      </div>
      <p className="text-sm text-gray-700">{comment.content}</p>
      {isLowCredibility && (
        <button
          onClick={() => setIsExpanded(false)}
          className="text-xs text-yellow-600 hover:text-yellow-800 mt-2"
        >
          Hide comment
        </button>
      )}
    </div>
  );
}

interface Post {
  id: number;
  author: string;
  title: string;
  content: string;
  timestamp: string;
  comments: Comment[];
}

function PostComponent({ post, threshold }: { post: Post; threshold: number }) {
  // ===== ETHOS INTEGRATION: Fetch credibility score for post author =====
  const { score, loading } = useEthosScore(post.author);
  const badge = score !== null ? getReputationBadge(score) : null;

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
        <div className="h-6 bg-gray-300 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-300 rounded w-5/6"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      {/* Post Header with Author Credibility */}
      <div className="flex items-center gap-3 mb-3">
        <span className="font-mono text-sm text-gray-700">
          {shortenAddress(post.author)}
        </span>
        {badge && (
          <span className={`text-sm px-3 py-1 rounded-full font-semibold ${badge.color}`}>
            {badge.label}
          </span>
        )}
        <span className="text-sm text-gray-600">Score: {score}</span>
        <span className="text-xs text-gray-400 ml-auto">{post.timestamp}</span>
      </div>

      {/* Post Content */}
      <h2 className="text-xl font-bold text-gray-900 mb-2">{post.title}</h2>
      <p className="text-gray-700 mb-4">{post.content}</p>

      {/* Comments Section */}
      <div className="mt-4 space-y-2">
        <h3 className="text-sm font-semibold text-gray-600 mb-2">
          Comments ({post.comments.length})
        </h3>
        {post.comments.map((comment) => (
          <CommentComponent key={comment.id} comment={comment} threshold={threshold} />
        ))}
      </div>
    </div>
  );
}

export default function CredFeedPage() {
  const [scoreThreshold, setScoreThreshold] = useState(1200);
  const [sortedPosts, setSortedPosts] = useState<Array<Post & { score: number | null }>>([]);
  const [loading, setLoading] = useState(true);

  // ===== ETHOS INTEGRATION: Fetch scores for all post authors and sort =====
  useEffect(() => {
    async function fetchScoresAndSort() {
      setLoading(true);
      
      // Fetch Ethos scores for all post authors
      const postsWithScores = await Promise.all(
        MOCK_POSTS.map(async (post) => {
          try {
            const response = await fetch(
              `https://api.ethos.network/api/v2/score/address?address=${post.author}`
            );
            const data = await response.json();
            return { ...post, score: data.score };
          } catch (error) {
            console.error(`Error fetching score for ${post.author}:`, error);
            return { ...post, score: null };
          }
        })
      );

      // ===== SORT BY CREDIBILITY SCORE (descending) =====
      const sorted = postsWithScores.sort((a, b) => {
        if (a.score === null) return 1;
        if (b.score === null) return -1;
        return b.score - a.score;
      });

      setSortedPosts(sorted);
      setLoading(false);
    }

    fetchScoresAndSort();
  }, []);

  const thresholdOptions = [
    { value: 0, label: 'All Posts (0+)' },
    { value: 1200, label: 'Neutral+ (1200+)' },
    { value: 1400, label: 'Trusted+ (1400+)' },
    { value: 1600, label: 'High Trust (1600+)' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            CredFeed
            <span className="text-indigo-600"> by Ethos</span>
          </h1>
          <p className="text-gray-600">
            Reputation-powered content curation — See what trusted voices are saying
          </p>
        </div>

        {/* Filter UI */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Minimum Score Threshold
              </label>
              <p className="text-xs text-gray-500">
                Posts and comments below this score will be filtered or collapsed
              </p>
            </div>
            <div className="flex gap-2">
              {thresholdOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setScoreThreshold(option.value)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    scoreThreshold === option.value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-indigo-900">
            <strong>How it works:</strong> Posts are sorted by author credibility score (powered by Ethos).
            Comments from low-credibility accounts are collapsed by default. Adjust the threshold above to control visibility.
          </p>
        </div>

        {/* Posts Feed */}
        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                <div className="h-6 bg-gray-300 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-300 rounded w-5/6"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {sortedPosts
              .filter((post) => post.score !== null && post.score >= scoreThreshold)
              .map((post) => (
                <PostComponent key={post.id} post={post} threshold={scoreThreshold} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}