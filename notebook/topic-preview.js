// Optional atlas previews. Reuse the same articles, IDs and reading links.
(() => {
  const count = new URLSearchParams(location.search).get('topics');
  if (count !== '5' && count !== '8') return;

  const topics = {
    'SQL': ['db-missing-rain', 'db-left-join', 'db-union', 'db-tide-lag', 'db-page-cursor'],
    '算法': ['python-stable-sort', 'python-bisect', 'waypoint-time-budget', 'waypoint-ferry-bfs']
  };
  if (count === '8') {
    topics['文本处理'] = ['python-pathlib', 'python-splitlines'];
    topics['检索'] = ['waypoint-place-identity', 'waypoint-search-fusion'];
    topics['并发'] = ['waypoint-parallel', 'waypoint-request-version'];
  }
  for (const [topic, slugs] of Object.entries(topics)) {
    for (const post of posts) {
      if (slugs.includes(post.slug)) post.topic = topic;
    }
  }
})();
