const express = require('express');
const router  = express.Router();
const axios   = require('axios');

const YT_BASE = 'https://www.googleapis.com/youtube/v3';

// ── GET search videos ────────────────────────────────────────
router.get('/search', async (req, res) => {
  try {
    const { q, maxResults = 12, pageToken } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const params = {
      key:        process.env.YOUTUBE_API_KEY,
      part:       'snippet',
      q:          q.trim(),
      type:       'video',
      maxResults: Math.min(parseInt(maxResults, 10) || 12, 25),
      order:      'relevance',
      safeSearch: 'moderate',
    };

    if (pageToken) params.pageToken = pageToken;

    const response = await axios.get(`${YT_BASE}/search`, { params });

    const videos = (response.data.items || []).map(item => ({
      id:           item.id.videoId,
      title:        item.snippet.title,
      description:  item.snippet.description,
      thumbnail:    item.snippet.thumbnails?.medium?.url ||
                    item.snippet.thumbnails?.default?.url || '',
      channelTitle: item.snippet.channelTitle,
      publishedAt:  item.snippet.publishedAt,
      url:          `https://www.youtube.com/watch?v=${item.id.videoId}`,
      embedUrl:     `https://www.youtube.com/embed/${item.id.videoId}`,
    }));

    res.json({
      success:       true,
      videos,
      nextPageToken: response.data.nextPageToken || null,
      totalResults:  response.data.pageInfo?.totalResults || 0,
    });
  } catch (err) {
    console.error('YouTube search error:', err.response?.data?.error?.message || err.message);
    res.status(err.response?.status || 500).json({
      error: err.response?.data?.error?.message || 'YouTube search failed',
    });
  }
});

// ── GET video details ─────────────────────────────────────────
router.get('/video/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;

    const response = await axios.get(`${YT_BASE}/videos`, {
      params: {
        key:  process.env.YOUTUBE_API_KEY,
        part: 'snippet,statistics,contentDetails',
        id:   videoId,
      },
    });

    const items = response.data.items || [];
    if (items.length === 0) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const v = items[0];
    res.json({
      success: true,
      video: {
        id:           v.id,
        title:        v.snippet.title,
        description:  v.snippet.description,
        thumbnail:    v.snippet.thumbnails?.high?.url || '',
        channelTitle: v.snippet.channelTitle,
        viewCount:    v.statistics?.viewCount,
        likeCount:    v.statistics?.likeCount,
        duration:     v.contentDetails?.duration,
        embedUrl:     `https://www.youtube.com/embed/${v.id}`,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;