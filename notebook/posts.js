// Each entry is a local article. Body blocks can be text, headings, snippets or a small interactive example.
const repo = 'https://github.com/freewhiterain/Waypoint';
const posts = [
  {
    slug: 'waypoint-routing', title: 'WayPoint 如何让旅途少绕路',
    topic: 'WayPoint', subject: '行程编排', cover: 'map',
    summary: '想去的地方都选好了。谁来决定先看灯塔，还是先去码头？',
    body: [
      '在海边住一晚，第二天想去灯塔、码头和旧书店。三个地方都喜欢，顺序却有讲究。早一点从民宿出发，省下来的半小时，我宁愿坐在码头吹风。',
      { heading: '把顺序换一换' },
      '下面是一座虚构的海边小城。保留同样的三个目的地，试着改一改访问顺序，看看时间花在了哪段路上。',
      { lab: 'route' },
      '这个小例子只比较两条路线。真正排一天的行程，还要考虑店几点关门、要不要回酒店、旅客有没有指定必去的地方。最短的路也可能刚好撞上闭馆。',
      { heading: '模型选地点，程序排时间' },
      'WayPoint 把两件事拆开。模型从有证据的候选地点中挑出符合偏好的 ID。排程代码再根据交通代价安排日期和顺序，检查开放时间、每日路程和预算。成文时，模型只负责写每个时段的描述。',
      { code: '候选地点  →  按 ID 选点\n         →  分天、排序、安排餐宿\n         →  检查时间、路程和预算\n         →  生成描述', lang: '流程简图' },
      '交通数据的精度也会影响决策。查不到真实路线时，坐标距离仍能帮助比较远近，但不该把粗略的估算写成精确的车程。',
      { heading: '如果还是不顺路' },
      '模型选点的路径最多走三轮。检查器会把上一轮的问题带回下一轮。若依然绕路，程序尝试移除太偏的景点，只有违规条数下降才接受修改。预算也有独立的修复步骤。最后还没解决的冲突会保留为告警。',
      '把每个决定留在能检查它的地方，行程里才有余地，容得下一场雨，或一家临时想进去的旧书店。'
    ],
    links: [['WayPoint 行程编排引擎', repo + '/blob/main/docs/planning-engine.md'], ['排程入口 planner.py', repo + '/blob/main/app/agents/itinerary/planner.py']]
  },
  {
    slug: 'python-yield', title: '一次 next() 会读几行日志？',
    topic: 'Python', subject: '生成器', cover: 'desk',
    summary: '从十万行日志里找第一条超时，看看 yield 在哪里停下，又从哪里继续。',
    body: [
      '夜里，服务留下十万行日志。早上打开电脑，我只想找第一条超时。如果答案就在第二行，还有必要把剩下的记录全扫一遍吗？',
      { heading: '让调用方决定读到哪里' },
      '用一个生成器筛选超时记录。调用 timeouts(lines) 会得到生成器对象，第一次请求结果时，函数体才开始执行。',
      { lang: 'Python', filename: 'timeouts.py', code: 'def timeouts(lines):\n    for line in lines:\n        if line.startswith("TIMEOUT "):\n            yield line.rstrip()\n\nwith open("app.log", encoding="utf-8") as log:\n    hits = timeouts(log)\n    print(next(hits, None))' },
      '每次调用 next() 都会继续扫描，直到遇到一次 yield 或者输入耗尽。这里的 None 是没有匹配项时的默认值。下面的小实验省略了默认值，好看清迭代何时结束。',
      { lab: 'yield' },
      { heading: '暂停的地方也有记忆' },
      '第二次调用会从上次 yield 后面继续。文件迭代器的位置和局部变量都保留下来，所以不用从第一行重新开始。遇到最后一条匹配时，也还不知道它是最后一条。再请求一次，读完剩余输入，才会遇到 StopIteration。',
      '提前停下能省掉后续的逐行处理，也不必保存全部匹配结果。底层文件缓冲可能已经预读了一些字节，所以这里数的是程序检查过的行数。记得在 with 作用域内完成读取。'
    ],
    links: [['Python 的 yield 表达式', 'https://docs.python.org/zh-cn/3/reference/expressions.html#yield-expressions'], ['内置函数 next()', 'https://docs.python.org/zh-cn/3/library/functions.html#next']]
  },
  {
    slug: 'redis-ttl', title: '还没到期，Redis 的键去哪了？',
    topic: '数据库', subject: 'Redis', cover: 'fields',
    summary: '一份还剩十分钟有效期的缓存忽然消失了。先分清过期和内存淘汰。',
    body: [
      '给一份旅行草稿设置十五分钟过期。五分钟后，再来取它时，却只拿到了空值。那没用完的十分钟，去了哪里？',
      { heading: '先问它还在不在' },
      '在测试环境中存一份缓存，再用 TTL 观察剩余秒数。下面的命令使用独立的示例键。',
      { lang: 'Redis', filename: 'itinerary.redis', code: 'SET demo:itinerary:sea "lighthouse" EX 900\nTTL demo:itinerary:sea\nGET demo:itinerary:sea' },
      '现代 Redis 中，TTL 返回非负数时，表示键还有多少秒过期。返回 -1 表示键存在、没有设置过期时间。返回 -2 表示键已经不存在了。最后一个结果没有告诉我们它为什么消失。',
      { heading: '两只不同的钟' },
      '过期看时间。到期之后，Redis 可以在访问时发现它已失效，也会主动抽样清理。淘汰看内存。当实例达到配置的内存上限，需要释放空间时，是否淘汰、从哪些键里选，由 maxmemory-policy 决定。',
      '例如 allkeys-lru 可以从所有键中挑选近期较少访问的键，采用的是近似 LRU。volatile-lru 只在设置了过期时间的键中挑选。选中一个还有十分钟才过期的键，完全可能。noeviction 则会拒绝需要额外内存的写入。',
      { lab: 'evict' },
      { heading: '把线索和结论分开' },
      '对照同一时间窗口内 INFO stats 中 expired_keys 和 evicted_keys 的增量，再核对业务的删除操作、键名和所在数据库。这两个计数器描述整个实例，不能单独证明某个键的去向。',
      '如果这份草稿是用户唯一的副本，就该另有可靠的存储。把它当缓存时，要提前写好未命中后怎么找回来。'
    ],
    links: [['Redis TTL', 'https://redis.io/docs/latest/commands/ttl/'], ['Redis 键淘汰策略', 'https://redis.io/docs/latest/develop/reference/eviction/']]
  },
  {
    slug: 'innodb-covering', title: '只读标题，MySQL 还要回表吗？',
    topic: '数据库', subject: 'MySQL', cover: 'books',
    summary: '给博客的文章目录加一个索引，再看看多选一个正文字段会怎样。',
    body: [
      '走进书店，翻目录就能找到书名和页码。只有想读那段文字时，才需要去翻正文。博客首页也面临相似的选择。',
      { heading: '先看看索引里有什么' },
      '假设用 InnoDB 存文章。id 是主键，给发布时间和完整标题建一个联合二级索引。',
      { lang: 'SQL', filename: 'posts.sql', code: 'CREATE TABLE posts (\n    id BIGINT PRIMARY KEY,\n    published_at DATETIME NOT NULL,\n    title VARCHAR(180) NOT NULL,\n    body TEXT,\n    INDEX ix_list (published_at, title)\n) ENGINE=InnoDB;' },
      '这个二级索引的叶子记录里，除了两个索引列，还有定位聚簇索引记录所需的主键值。因此查询 id、标题、发布时间时，索引里已经有了所需的全部字段。',
      { lang: 'SQL', filename: 'explain.sql', code: 'EXPLAIN SELECT id, title, published_at\nFROM posts ORDER BY published_at DESC LIMIT 10;\n\nEXPLAIN SELECT id, title, published_at, body\nFROM posts ORDER BY published_at DESC LIMIT 10;' },
      { heading: '多取一列，会发生什么' },
      '第二条查询还要 body。若优化器仍选择 ix_list，就通常需要拿主键再去聚簇索引找正文。这个额外的查找就是这里说的回表。',
      { lab: 'lookup' },
      '用有代表性的数据量跑 EXPLAIN，先看 key 选了哪个索引，再看 Extra 中有没有 Using index。小表可能走其他计划，事务可见性检查也可能让覆盖查询访问聚簇记录。不能只凭字段列表承诺固定的磁盘读取次数。',
      '对于首页，让接口只返回实际显示的字段，等读者翻开文章再加载正文。数据库轻松一些，网络上传的字节也少一些。'
    ],
    links: [['InnoDB 聚簇索引与二级索引', 'https://dev.mysql.com/doc/refman/8.4/en/innodb-index-types.html'], ['EXPLAIN 输出解读', 'https://dev.mysql.com/doc/refman/8.4/en/explain-output.html']]
  },
  {
    slug: 'waypoint-parallel', title: '五个 Agent，为什么分两批出发？',
    topic: 'WayPoint', subject: 'LangGraph', cover: 'beacon',
    summary: '天气随时都可以查。放到后面，整条规划链路反而可能更快。',
    body: [
      '出发前，得知道住哪里，吃什么，哪一天会下雨。把几件事交给不同的 Agent，一起查，听起来很快。可要算酒店到灯塔的路程，至少得先知道是哪间酒店、哪座灯塔。',
      { heading: '地点是交通的前提' },
      'WayPoint 的 create_research_plan 给交通任务声明了三项依赖，分别是景点、住宿、美食。parallel_groups 按依赖分组，然后把不被后续任务依赖的天气查询移到最后一组。Supervisor 按组调度。',
      { lang: '当前分组', code: '第一批   景点   住宿   美食\n                 ↓ 等齐候选地点\n第二批   交通   天气\n                 ↓\n         排程与检查' },
      { heading: '让天气晚一点出门' },
      '假设地点查询中最慢的一项需要 3 秒，天气需要 7 秒，交通需要 4 秒。这里用的是演算数字，忽略调度开销。',
      { lang: '分组耗时示例', code: '天气在第一批    max(3, 7) + 4 = 11 秒\n天气在第二批    3 + max(4, 7) = 10 秒' },
      '第一种安排中，交通已经拿到地点，却要等整批任务结束。把天气放到第二批，交通可以先一步出发。若天气只需 1 秒，两种排法就都是 7 秒。',
      '这个取舍和各批的耗时有关。换一组数字，答案可能反过来。若调度器允许每个任务在自身依赖满足时立即开始，天气就能从头跑到尾，交通也不用等它。'
    ],
    links: [['任务分组 planner.py', repo + '/blob/main/app/agents/planner.py'], ['Supervisor 的调度实现', repo + '/blob/main/app/agents/supervisor.py']]
  },
  {
    slug: 'python-closure', title: '三个闭包，怎么都到了终点站？',
    topic: 'Python', subject: '闭包', cover: 'plane-art',
    summary: '明明给三座小站各写了一句报站词，为什么每次响起的都是最后一站？',
    body: [
      '想让三个小函数各自报出一站的名字。先在循环里把它们存起来，等火车进站，再依次调用。',
      { lang: 'Python', filename: 'stations.py', code: 'def announcements():\n    calls = []\n    for stop in ["海湾", "松林", "白塔"]:\n        calls.append(lambda: stop)\n    return calls\n\nprint([f() for f in announcements()])\n# [\'白塔\', \'白塔\', \'白塔\']' },
      { heading: '什么时候读站名' },
      '这几个函数共享外层函数里的同一个 stop 变量。执行 lambda 时才会读取它。循环早已走完，变量最后一次指向的字符串是「白塔」。即使外层函数已经返回，只要闭包还在使用这份绑定，它就仍然可用。',
      { heading: '把站名留在创建的那一刻' },
      '在刚才的循环中，替换添加函数的这一行，再运行一次。',
      { lang: 'Python', filename: 'stations.py', code: 'calls.append(lambda name=stop: name)\n# [\'海湾\', \'松林\', \'白塔\']' },
      '默认参数表达式在创建函数时就会求值。每次循环创建的函数因此保留了当时那个字符串的引用。要是换成可变对象，之后又在原地修改了它，默认参数并不会替你保存一份独立的深拷贝。'
    ],
    links: [['Python FAQ 中的循环与 lambda', 'https://docs.python.org/3/faq/programming.html#why-do-lambdas-defined-in-a-loop-with-different-values-all-return-the-same-result']]
  },
  // Additional examples for the larger knowledge map.
  {
    slug: 'python-counter', title: '这周的手记里，哪两个词最常出现？',
    topic: 'Python', subject: '计数器', cover: 'desk',
    summary: '用 Counter 数一数手记标签。两个标签同样热门，谁会排在前面？',
    body: [
      '周日收拾书桌，三张便笺上都写着「雨」。想给这周的手记做个小索引，先挑出出现次数最多的两个标签。',
      { heading: '一次送进一条手记' },
      '每条手记带着自己的标签列表。建一个空的 Counter，读到新的一篇，就用 update 把这一篇的标签累加进去。',
      { lang: 'Python', filename: 'weekly_tags.py', code: 'from collections import Counter\n\nnotes = [[\'雨\', \'夜航\'], [\'灯塔\', \'雨\'], [\'灯塔\', \'雨\', \'夜航\']]\ncounts = Counter()\nfor tags in notes:\n    counts.update(tags)\n\nprint(counts.most_common(2))\n# [(\'雨\', 3), (\'夜航\', 2)]' },
      { heading: '第二名有两位' },
      '「夜航」和「灯塔」各出现两次。most_common 遇到次数相同的标签，会按首次出现的顺序排列。「夜航」在第一篇就出现了，第二个位置就给了它。',
      '如果希望把并列第二的标签都展示出来，可以先取完整排名，再用第二项的次数作为门槛。只有一项甚至一项也没有时，直接展示已有结果就好。'
    ],
    links: [['Python 的 Counter 计数器', 'https://docs.python.org/zh-cn/3/library/collections.html#collections.Counter']]
  },
  {
    slug: 'waypoint-place-identity', title: '地图上有两座「白沙码头」',
    topic: 'WayPoint', subject: '地点去重', cover: 'coast',
    summary: '一份游记写着老码头，另一份写着白沙码头。合并候选地点时，该相信哪个名字？',
    body: [
      '假设两篇游记都推荐去白沙码头看渔船。把名字相同的地点合并，第二天的路线就少绕一趟。可要是海湾两岸各有一座同名码头呢？',
      { heading: '给地点留一张名片' },
      '假设地图服务为每个地点分配了稳定的编号。把来源和编号一起用作键，先合并已经确认是同一地点的记录。原来的称呼可以收进别名表，方便之后搜索。',
      { lang: '候选地点', code: '海图 A   031   白沙码头   北岸\n海图 A   031   老码头     北岸\n海图 A   082   白沙码头   南岸\n\n3 条记录 → 2 个地点' },
      { heading: '给不确定的结果留个位置' },
      '如果另一家地图服务也传来编号 031，就得另作核对。两家服务各自编号，数字恰好相同说明不了什么。可以先按地名和坐标找出疑似重复项，再核对地址与入口。海边尤其要小心，直线距离很近的两个登船口，中间可能隔着一片水。'
    ],
    links: [['WayPoint 项目仓库', repo]]
  },
  {
    slug: 'db-missing-rain', title: '三天的雨量，为什么只算了两天？',
    topic: '数据库', subject: '空值', cover: 'fields',
    summary: '零毫米、六毫米，还有一天仪器断了电。用同一张表看看 COUNT 和 AVG 各自数了什么。',
    body: [
      '沿着铁路线，每座小站都有一台自动雨量计。周一没有下雨，周二仪器断了电，周三量到了六毫米。周一和周二，表格里该怎么填？',
      { heading: '把零和缺测分开' },
      '周一的读数是 0，周二的读数未知，留作 NULL。先用 SQLite 的 VALUES 把这三天放进一张临时结果表。',
      { lang: 'SQL', filename: 'rain.sql', code: 'WITH rain(day, mm) AS (\n  VALUES (\'周一\', 0), (\'周二\', NULL), (\'周三\', 6)\n)\nSELECT COUNT(*) AS days,\n       COUNT(mm) AS measured,\n       AVG(mm) AS mean_mm\nFROM rain;' },
      '结果依次是 3、2 和 3.0。COUNT(*) 数行，COUNT(mm) 数有读数的行。求平均时，周一的 0 也占一天，周二的 NULL 则没有进入分母。',
      { heading: '给平均值补一句说明' },
      '图表上可以写「有记录的两天，日均雨量 3 毫米」。如果把断电那天补成 0，均值会降到 2 毫米。那就等于替一座沉默的气象站宣布，周二没有下雨。'
    ],
    links: [['SQLite 聚合函数', 'https://www.sqlite.org/lang_aggfunc.html']]
  },
  {
    slug: 'waypoint-sunset-window', title: '想赶上灯塔日落，几点得离开书店？',
    topic: 'WayPoint', subject: '时间窗', cover: 'beacon',
    summary: '从日落时刻往回推，算出还能在旧书店多读几页。顺便看看哪一步把行程排得太紧。',
    body: [
      '假设海岬的日落在 18:20。想在天色变金之前留出十五分钟找机位，还要从旧书店走到灯塔。有人问，下午五点半能不能再点杯咖啡？',
      { heading: '把终点钉在时间轴上' },
      '把每一段活动允许的起止范围记成时间窗。沿着已经选好的路线倒推，用下一站的最晚开始时间，减去路上和本站需要的时间，就能得到本站最晚可以开始的时刻。',
      { lang: '倒推离店时间', code: '18:20  日落\n18:05  提前 15 分钟到达\n17:40  步行 25 分钟\n17:30  再留 10 分钟余量' },
      { heading: '哪一站还有余量' },
      '如果 17:10 到书店，还能停留二十分钟。17:30 才到，坐下来喝咖啡就会挤掉留给路上的时间。若书店 17:15 打烊，还得把离店时间收紧到 17:15。每一步都取更早的上限，才能看出到底是哪扇门先关上。'
    ],
    links: [['WayPoint 项目仓库', repo]]
  },
  {
    slug: 'python-stable-sort', title: '两班飞机同时起飞，谁排在前面？',
    topic: 'Python', subject: '稳定排序', cover: 'plane-art',
    summary: '给候机楼的屏幕排一张时刻表，看看只按时间排序会留下哪些原始信息。',
    body: [
      '小机场把出港航班按录入顺序发过来。显示屏需要按起飞时间排列，同时起飞的航班则保留原来的先后。',
      { heading: '只拿时间来比较' },
      '这里的航班都在同一天，时刻统一写成两位小时和两位分钟。这样字符串的先后正好对应时间的早晚。',
      { lang: 'Python', filename: 'departures.py', code: 'flights = [(\'WR302\', \'08:40\'), (\'WR207\', \'08:10\'), (\'WR105\', \'08:40\')]\nboard = sorted(flights, key=lambda flight: flight[1])\nfor number, time in board:\n    print(time, number)\n# 08:10 WR207\n# 08:40 WR302\n# 08:40 WR105' },
      { heading: '相同的键，原来的次序' },
      'WR302 依然在 WR105 前面。Python 的排序是稳定的，两项的排序键相等时，它们在输入中的相对次序就会保留下来。sorted 还会返回一个新列表，原始记录依旧可以拿来对照。',
      '要是机场希望同一时刻按航班号升序显示，把键换成 lambda flight: (flight[1], flight[0])，第二行就轮到 WR105 了。'
    ],
    links: [['Python 排序指南', 'https://docs.python.org/zh-cn/3/howto/sorting.html']]
  },
  {
    slug: 'db-left-join', title: '书架上，哪本书还没人借过？',
    topic: '数据库', subject: '左连接', cover: 'books',
    summary: '从书目出发，用 LEFT JOIN 找到借阅簿里从未出现过的书。',
    body: [
      '小书屋的借阅簿上，《潮汐》出现了两次，《夜航》出现了一次。想给无人问津的书留一块展示位，仅翻借阅簿够吗？',
      { heading: '从完整的书目开始' },
      '让书目站在 LEFT JOIN 左边，每本书按编号去右边找借阅记录。这里的编号指向具体的一本藏书，书名相同也不会认错。',
      { lang: 'SQL', filename: 'shelf.sql', code: 'WITH books(id, title) AS (\n  VALUES (1, \'潮汐\'), (2, \'松林\'), (3, \'夜航\')\n), loans(book_id) AS (\n  VALUES (1), (1), (3)\n)\nSELECT b.title\nFROM books AS b\nLEFT JOIN loans AS l ON l.book_id = b.id\nWHERE l.book_id IS NULL;' },
      { heading: '寻找落单的那一行' },
      '先去掉 WHERE 条件，再把 l.book_id 也放进 SELECT。结果会有四行，《潮汐》占两行，《夜航》占一行，《松林》也有一行，只是右侧的编号为 NULL。',
      '恢复条件，留下的便是《松林》。这里检查借阅编号，是因为匹配成功时这个字段一定有值。如果改查可为空的归还日期，还没归还的书也可能混进来。'
    ],
    links: [['SQLite 的连接和筛选', 'https://www.sqlite.org/lang_select.html']]
  },
  {
    slug: 'waypoint-time-budget', title: '沿海小镇的九十分钟，留给哪两站？',
    topic: 'WayPoint', subject: '背包问题', cover: 'fields',
    summary: '把候车的空档当成一只背包。单项得分最高的景点，为什么会输给另外两站？',
    body: [
      '海边小站的下一班列车还要九十分钟。车站旁有花田、盐铺和一座小展馆。假设每次都从车站出发再走回来，往返和游览时间已经合在一起。',
      { heading: '先选最喜欢的地方' },
      '给三处地方各打一个偏好分。若先去分数最高的花田，回来只剩三十分钟，另外两处都赶不上。',
      { lang: '候车空档', code: '花田     60 分钟    8 分\n盐铺     40 分钟    6 分\n展馆     50 分钟    7 分\n\n盐铺 + 展馆 = 90 分钟，13 分' },
      { heading: '给每个选择留两条路' },
      '每个地点最多去一次，停留时间能相加，偏好分也能相加。这就可以用 0/1 背包来算。依次考虑每一站，比较跳过它的最高分，以及给它留足时间后能得到的总分。三站的时候，拿纸列出所有组合就能核对。',
      '如果盐铺后门直通花田，走这一条路可以省下二十分钟，原先的往返时间就不再适用。此时还得记住上一站在哪里，才能算出下一段真正需要的时间。'
    ],
    links: [['WayPoint 项目仓库', repo]]
  },
  {
    slug: 'db-rollback', title: '按下取消，草稿能回到上一版吗？',
    topic: '数据库', subject: '事务', cover: 'desk',
    summary: '同时改动标题和正文，再用一次 ROLLBACK 退回修改前的草稿。',
    body: [
      '把手记标题从「晚潮」改成「晨雾」，正文也从傍晚挪到清晨。保存前读了一遍，还是喜欢原来那盏灯。两处修改怎么一起撤销？',
      { heading: '划出可以撤销的范围' },
      '在一个新的 SQLite 连接里运行下面的脚本。先把初稿写入临时表，再用 BEGIN 开始本次修改。两次查询都在同一个连接上执行。',
      { lang: 'SQL', filename: 'draft.sql', code: 'CREATE TEMP TABLE draft(title TEXT, line TEXT);\nINSERT INTO draft VALUES (\'晚潮\', \'灯塔亮了。\');\n\nBEGIN;\nUPDATE draft SET title = \'晨雾\';\nUPDATE draft SET line = \'第一班船离岸。\';\nSELECT * FROM draft;\nROLLBACK;\nSELECT * FROM draft;' },
      '第一次查询能看见标题「晨雾」，正文里第一班船刚离岸。执行 ROLLBACK 后，标题又成了「晚潮」，正文里的灯塔也亮了。',
      { heading: '别让事务陪着人慢慢改稿' },
      '真实编辑器可以先在本地保留修改，等用户按下保存，再短暂开启事务并提交。已经提交的版本如果也想撤销，需要另外保留历史记录。'
    ],
    links: [['SQLite 事务控制', 'https://www.sqlite.org/lang_transaction.html']]
  },
  {
    slug: 'python-bisect', title: '刚到码头，下一班船几点开？',
    topic: 'Python', subject: '二分查找', cover: 'coast',
    summary: '在有序时刻表里找下一班渡轮，出发时间恰好等于查询时间时，该选哪一班？',
    body: [
      '灯塔下的小船每天往返四次。站牌有两个显示选项，查看从此刻起的班次，或者只看此刻之后的班次。整点到达时，两种答案可能差很远。',
      { heading: '把时刻排成一列' },
      '用午夜起算的分钟数表示当天时刻。先把发船时间从早到晚排好，再分别用 bisect_left 和 bisect_right 查找上午九点的插入位置。',
      { lang: 'Python', filename: 'ferry.py', code: 'from bisect import bisect_left, bisect_right\n\nboats = [480, 540, 630, 720]\nnow = 9 * 60\nfor find in (bisect_left, bisect_right):\n    i = find(boats, now)\n    if i == len(boats):\n        print(\'今日已停航\')\n    else:\n        h, m = divmod(boats[i], 60)\n        print(f\'{h:02d}:{m:02d}\')\n# 09:00\n# 10:30' },
      { heading: '正好九点的那班船' },
      '左侧插入点指向第一班时间大于或等于九点的船。右侧插入点跳过九点整的班次，指向十点半。把 now 加一分钟，两种查法就都指向十点半。',
      '过了末班船，插入点落在列表末尾。代码在取值前先检查这个位置，空时刻表也能得到「今日已停航」。'
    ],
    links: [['Python 的 bisect 模块', 'https://docs.python.org/zh-cn/3/library/bisect.html']]
  },
  {
    slug: 'db-union', title: '两沓明信片，寄往几座城？',
    topic: '数据库', subject: '去重', cover: 'plane-art',
    summary: '同一份寄件记录，数明信片和数目的地，恰好用得上 UNION ALL 与 UNION。',
    body: [
      '早班邮车收走两张明信片，午后又收走三张。有人想知道邮袋里装了几张，有人想在地图上标出收信的城市。',
      { heading: '把两班邮车的记录接起来' },
      '每一行代表一张明信片。先保留全部行，再看只保留不同城市的结果。',
      { lang: 'SQL', filename: 'postcards.sql', code: 'WITH morning(city) AS (\n  VALUES (\'青岛\'), (\'宁波\')\n), afternoon(city) AS (\n  VALUES (\'宁波\'), (\'厦门\'), (\'厦门\')\n), cards AS (\n  SELECT city FROM morning\n  UNION ALL\n  SELECT city FROM afternoon\n), cities AS (\n  SELECT city FROM morning\n  UNION\n  SELECT city FROM afternoon\n)\nSELECT (SELECT COUNT(*) FROM cards) AS cards,\n       (SELECT COUNT(*) FROM cities) AS cities;' },
      { heading: '选了哪些列，就比较哪些列' },
      '结果是 5 张明信片、3 座城市。UNION 会把两班车里重复出现的宁波合并，也会把午后那两行厦门合并。',
      '如果两个 SELECT 都多取一列唯一的明信片编号，即使目的地相同，整行也会不同。想统计城市数量，就让参与去重的行只保留城市。'
    ],
    links: [['SQLite 复合查询', 'https://www.sqlite.org/lang_select.html']]
  },
  {
    slug: 'waypoint-search-fusion', title: '搜「能听见海的书店」，两张榜单怎么合？',
    topic: 'WayPoint', subject: '检索融合', cover: 'books',
    summary: '关键词能认出店名，语义搜索能找到临海的阅读角。用两份排名一起挑出值得细看的结果。',
    body: [
      '假设搜索「能听见海的书店」，关键词检索先找到了招牌上写着「听海」的店。语义检索把一篇写着「推开窗就有浪声」的游记排在前面。两份结果都值得看。',
      { heading: '给名次换一个分数' },
      '两种检索的原始分数可能相差很大。可以先按地点对齐结果，再用倒数排名融合。这里从第一名开始计数，每次上榜就记 1 ÷（10 + 名次）分，最后相加。常数 10 只为举例。',
      { lang: '两家书店的得分', code: '听海书屋   关键词第 1，语义第 4\n1/11 + 1/14 ≈ 0.162\n\n南堤旧书   关键词第 2，语义第 1\n1/12 + 1/11 ≈ 0.174' },
      { heading: '再打开游记看一句' },
      '南堤旧书在这两家里排得更靠前。下一步可以让系统把提到海浪声的原句和来源带回来。如果原文说的是「搬家之前，推开窗就有浪声」，就该先核对新地址。排名能帮人决定先读哪一页，店里的那扇窗还得另找证据。'
    ],
    links: [['WayPoint 项目仓库', repo]]
  },
  {
    slug: 'python-pathlib', title: '地图文件名里多了一个点',
    topic: 'Python', subject: '路径处理', cover: 'map',
    summary: '把 coast.v2.gpx 对应的预览图命名为 coast.v2.png，让版本号留在原处。',
    body: [
      '整理海岸徒步的轨迹时，每改一次路线就给文件名加一个版本号。现在要为每份轨迹预留同名预览图，目录和版本号都要保留。',
      { heading: '找到最后一个后缀' },
      '直接按点号切开文件名，再取第一段，coast.v1 和 coast.v2 就都只剩 coast 了。用 pathlib 把目录、文件名和最后一个后缀拆开看。',
      { lang: 'Python', filename: 'map_names.py', code: 'from pathlib import PurePosixPath\n\ntrack = PurePosixPath(\'maps/五月/coast.v2.gpx\')\nprint(track.stem)                 # coast.v2\nprint(track.suffix)               # .gpx\nprint(track.with_suffix(\'.png\'))  # maps/五月/coast.v2.png\nprint(track)                      # maps/五月/coast.v2.gpx' },
      { heading: '先算好名字，再生成预览' },
      'with_suffix 返回一个新路径，只替换最后的 .gpx。原路径没有变化，实际文件也没有被移动或转换。这里用 PurePosixPath，方便在不同系统上演算同一套斜杠路径。',
      '若输入改为 coast.v2.gpx.gz，一次替换会得到 coast.v2.gpx.png。需要移除压缩后缀时，先确认它确实是 .gz，再用 with_suffix(\'\') 去掉这一层。'
    ],
    links: [['Python 的 pathlib 路径操作', 'https://docs.python.org/zh-cn/3/library/pathlib.html']]
  },
  {
    slug: 'db-tide-lag', title: '比起上一次，潮水涨了多少？',
    topic: '数据库', subject: '窗口函数', cover: 'beacon',
    summary: '把潮位表按时间排好，用 LAG 取出前一次观测值，算出每一段涨落。',
    body: [
      '灯塔下的水尺，每隔一小时拍一张照片。六点读到 84 厘米，七点 96 厘米，八点 91 厘米。要在每个读数旁边标出变化，可以让 SQL 顺手看一眼上一行。',
      { heading: '先约定上一行是谁' },
      '这里的三个时刻都在同一天，每小时只有一条记录。窗口里的 ORDER BY hour 决定 LAG 按什么顺序找前一个读数，最后一行 ORDER BY hour 则安排结果的显示顺序。',
      { lang: 'SQL', filename: 'tide.sql', code: 'WITH tide(hour, cm) AS (\n  VALUES (8, 91), (6, 84), (7, 96)\n)\nSELECT hour, cm,\n       cm - LAG(cm) OVER (ORDER BY hour) AS delta_cm\nFROM tide\nORDER BY hour;' },
      { heading: '第一格为什么留白' },
      '六点之前没有可供比较的记录，差值是 NULL。七点涨了 12 厘米，八点落了 5 厘米。给第一格填 0，会让人以为六点的潮水没有动过。',
      '如果七点那张照片丢了，八点就会和六点比较，得到 7 厘米。要画每小时的涨落，还得检查相邻两次观测究竟隔了多久。'
    ],
    links: [['SQLite 窗口函数', 'https://www.sqlite.org/windowfunctions.html']]
  },
  {
    slug: 'python-default-arguments', title: '第二天的路线里，怎么还有昨天的站？',
    topic: 'Python', subject: '默认参数', cover: 'fields',
    summary: '一个空列表当默认值，两次调用共用了一份路线。把创建列表的时机往后挪一步。',
    body: [
      '昨天在麦田下车，今天从海湾出发。连续创建两条路线，第二条却悄悄带上了第一条里的麦田。',
      { heading: '空列表只创建了一次' },
      '执行函数定义时，默认参数里的列表就创建好了。每次省略 route，函数都会拿到同一个列表。第一次 append 改动的内容，也会留给下一次调用。',
      { lang: 'Python', filename: 'routes.py', code: 'def shared(stop, route=[]):\n    route.append(stop)\n    return route\n\nprint(shared(\'麦田\'))  # [\'麦田\']\nprint(shared(\'海湾\'))  # [\'麦田\', \'海湾\']\n\ndef add_stop(stop, route=None):\n    if route is None:\n        route = []\n    route.append(stop)\n    return route\n\nprint(add_stop(\'麦田\'))  # [\'麦田\']\nprint(add_stop(\'海湾\'))  # [\'海湾\']' },
      { heading: '把新的一天留给调用者' },
      '第二个函数用 None 表示没有提供路线。每次遇到 None，就在函数内部新建列表。想接着上一站走，也可以主动传入已有路线。',
      '这里用 is None 判断还有个好处。调用者传入空列表时，函数会把第一站写进这个列表。换成 if not route，就连特意传进来的空列表也会被替换掉。'
    ],
    links: [['Python 教程中的默认值参数', 'https://docs.python.org/zh-cn/3/tutorial/controlflow.html#default-argument-values']]
  },
  {
    slug: 'waypoint-request-version', title: '改去南湾了，为什么还在推荐北岸的民宿？',
    topic: 'WayPoint', subject: '版本校验', cover: 'desk',
    summary: '两次住宿查询前后发出，回复顺序却颠倒了。给每次请求带一个版本号，守住当前的选择。',
    body: [
      '假设旅行草稿最初选了北岸。查询民宿的请求刚发出去，旅客就把目的地改成南湾。南湾的结果很快显示出来，过了两秒，地图上的图钉又跳回了北岸。',
      { heading: '把出发时的版本带回来' },
      '给这份草稿的住宿查询保留一个递增的版本号。每次发起新查询，先增加版本号，再把当前值交给这次请求。等结果返回，只有版本仍然相同，才更新面板。',
      { lang: '两次查询', code: '09:00:00   发出北岸查询   版本 7\n09:00:01   发出南湾查询   版本 8\n09:00:02   收到南湾结果   8 = 8，显示\n09:00:04   收到北岸结果   7 ≠ 8，忽略' },
      { heading: '错误提示也要核对版本' },
      '旧请求有时带回一条超时提示。如果只在成功时检查版本，屏幕上就可能一边展示南湾的民宿，一边提示查询失败。错误提示和加载状态也应遵守同一条规则。交通与住宿各自维护版本，换一班车时就不会顺手丢掉仍然有效的民宿结果。'
    ],
    links: [['WayPoint 项目仓库', repo]]
  },
  {
    slug: 'python-splitlines', title: '书单末尾，真的多了一本空白书吗？',
    topic: 'Python', subject: '文本分行', cover: 'books',
    summary: '同一张书单里混着两种换行符。用 splitlines 分清段落之间的空行和文件末尾的换行。',
    body: [
      '从两台电脑上复制书名，拼成一份待读清单。两组书之间留了一个空行，保存时又在最后按了一次回车。',
      { heading: '先看换行符藏在哪里' },
      '第一行用回车加换行结束，后面只用换行。直接按换行字符切开，第一本书的名字后面还会留下一枚回车符，列表末尾也多出一个空字符串。',
      { lang: 'Python', filename: 'bookshelf.py', code: 'text = \'海边的信\\r\\n\\n候鸟图鉴\\n\'\nprint(text.split(\'\\n\'))\n# [\'海边的信\\r\', \'\', \'候鸟图鉴\', \'\']\nprint(text.splitlines())\n# [\'海边的信\', \'\', \'候鸟图鉴\']' },
      { heading: '留住中间的空行' },
      'splitlines 会把回车加换行当成一个分行边界。两本书之间那一整行空白会保留下来，结尾用于结束最后一行的换行符则不会凭空添一条记录。',
      '做书架预览时，可以把中间的空字符串画成一小段留白。若要原样拼回文本，改用 splitlines(keepends=True) 保留每一行自己的行尾字符。'
    ],
    links: [['Python 字符串的 splitlines 方法', 'https://docs.python.org/zh-cn/3/library/stdtypes.html#str.splitlines']]
  },
  {
    slug: 'db-page-cursor', title: '翻到下一页，别漏掉同一天的照片',
    topic: '数据库', subject: '游标分页', cover: 'map',
    summary: '给日期相同的照片排出先后，把上一页末尾的日期和编号一起带到下一页。',
    body: [
      '沿海旅行的相册按日期倒序排列。六月八日拍了三张照片，一页只放两张。下一页如果直接从六月七日开始，就漏掉了一张。',
      { heading: '让每张照片都有确定的位置' },
      '约定日期相同时，编号较大的排在前面。编号唯一，两列都有值。第一页显示编号 9 和 8，最后一张的位置就是日期 2026-06-08 和编号 8。',
      { lang: 'SQL', filename: 'album.sql', code: 'WITH photos(day, id) AS (\n  VALUES (\'2026-06-08\', 9), (\'2026-06-08\', 8),\n         (\'2026-06-08\', 7), (\'2026-06-07\', 6)\n)\nSELECT day, id FROM photos\nWHERE (day, id) < (\'2026-06-08\', 8)\nORDER BY day DESC, id DESC\nLIMIT 2;' },
      { heading: '从那张照片之后接着读' },
      'SQLite 从左往右比较这两个值。日期更早的照片可以入选，日期相同就继续比较编号。最终第二页是编号 7 和 6，落在页缝里的那张照片也找回来了。',
      '如果下一次把编号改成升序，筛选条件也得跟着改。同一天里，应该找编号更大的照片，不能再原样套用这里的小于号。'
    ],
    links: [['SQLite 行值比较和分页', 'https://www.sqlite.org/rowvalue.html']]
  },
  {
    slug: 'waypoint-ferry-bfs', title: '从海港到白鹭岛，最少换几次船？',
    topic: 'WayPoint', subject: '广度优先', cover: 'coast',
    summary: '沿着渡轮航线一圈圈往外找。第一次遇见白鹭岛，就能知道最少需要搭几段船。',
    body: [
      '假设一座海港有几条小岛航线，每条航线只连接两个码头，到站后要换另一条船才能继续走。带着行李的人只想少换乘，暂时不考虑时刻表。',
      { heading: '按乘船次数分层' },
      '从海港出发，把一段船能到的码头先放进队列，再依次找出从这些码头继续坐一段船能到的新地点。每座码头第一次进队时就记下它的上一站，之后再遇到它便跳过。',
      { lang: '示例航线', code: '海港 → 松岛 → 白鹭岛\n海港 → 南沙 → 星湾 → 白鹭岛\n\n第 0 层   海港\n第 1 层   松岛、南沙\n第 2 层   白鹭岛、星湾' },
      { heading: '沿着上一站往回走' },
      '白鹭岛第一次出现在第二层。沿记录往回查，上一站是松岛，再上一站是海港。正向走这条路要搭两段船，在松岛换一次。',
      '这就是广度优先搜索。每一段都算一次，所以先碰到终点的那一层给出了最少乘船次数。若松岛每天只发一班船，换乘少的路线也可能要等到明天。想算最早到达时间，还要把下一班船的出发时刻算进去。'
    ],
    links: [['WayPoint 项目仓库', repo]]
  }
];
