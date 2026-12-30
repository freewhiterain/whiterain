// Standalone sample interview. No microphone, account or job application data.
(() => {
  const openApp = document.getElementById('open-lockoffer');
  if (openApp && (location.protocol === 'file:' || ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname))) {
    openApp.href = 'http://localhost:18100/';
    openApp.hidden = false;
  }

  const questions = [
    {
      topic: '后端开发 · 重复提交',
      text: '用户连续点了两次“提交订单”，怎么避免多下一单？',
      answers: [
        ['点完一次，就把按钮置灰。', '如果订单已写入，客户端却超时重试了呢？', '按钮只能限制当前页面。可以补充说明服务端怎么识别同一笔订单，并把首次的结果返回给重试请求。'],
        ['为每次下单生成唯一标识，重试时沿用。', '两个带相同标识的请求同时到达，谁能创建订单？', '说清标识与用户的关联，用数据库唯一约束处理并发，再解释后到的请求如何拿到已有订单。']
      ]
    },
    {
      topic: '项目经历 · 性能优化',
      text: '你在简历里提到页面打开更快了，怎么验证这次优化？',
      answers: [
        ['我自己多打开几次，感觉比之前快。', '你怎么排除浏览器缓存带来的影响？', '先固定设备与网络环境。分别记录首次打开和再次访问的数据，用同一项指标比较改动前后的差异。'],
        ['固定网络条件，比较两版页面的首屏加载时间。', '如果平均值变好了，仍有用户觉得慢呢？', '可以按设备和网络分组，再看较慢那部分访问的耗时。准备好解释你会怎样定位慢请求。']
      ]
    },
    {
      topic: '团队协作 · 需求变更',
      text: '上线前一天，产品经理想加一个新功能，你会怎么做？',
      answers: [
        ['先确认这个功能为什么必须今天做。', '如果确实影响上线，怎么判断应该改多少？', '让对方说清必须完成的用户任务。和开发、测试一起圈出最小改动，约定验收标准和回退方案。'],
        ['我会列出新增的开发和测试时间。', '如果发布日期固定，你有哪些备选方案？', '把缩小范围、分批上线、延后其他任务的代价讲清楚，再和负责人确认取舍。']
      ]
    }
  ];
  const answers = $('#answers'), followup = $('.followup');
  let index = 0;
  function showQuestion() {
    const question = questions[index];
    $('#number').textContent = (index + 1) + ' / ' + questions.length;
    $('#question-topic').textContent = question.topic;
    $('#question-text').textContent = question.text;
    followup.replaceChildren();
    answers.replaceChildren();
    for (const [choice, prompt, tip] of question.answers) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = choice;
      button.setAttribute('aria-pressed','false');
      button.onclick = () => {
        for (const other of answers.children) other.setAttribute('aria-pressed',String(button===other));
        const label = document.createElement('strong');
        label.textContent = '面试官追问';
        const next = document.createElement('p');
        next.textContent = prompt;
        const hint = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = '看回答思路';
        hint.append(summary,tip);
        followup.replaceChildren(label,next,hint);
      };
      answers.append(button);
    }
  }
  $('#another-question').onclick = () => {
    index = (index+1) % questions.length;
    showQuestion();
  };
  showQuestion();

  const practice = $('#practice'), intro = $('.intro-copy');
  function showStudio(initial = false) {
    const active = location.hash === '#practice';
    intro.hidden = active;
    practice.hidden = !active;
    if (active) {
      practice.focus({preventScroll:true});
      window.scrollTo(0,0);
    } else if (!initial && location.hash === '#studio') {
      $('.try').focus({preventScroll:true});
    }
  }
  addEventListener('hashchange', () => showStudio());
  addEventListener('keydown', event => {
    if (event.key === 'Escape' && !practice.hidden && !dialog.open &&
        !$('.topline').classList.contains('expanded') && $('#radio-panel').hidden) {
      location.hash = 'studio';
    }
  }, true);
  showStudio(true);
  const steps = document.querySelectorAll('.tour-steps button');
  const sheet = $('.sheet');
  let leaf = 0;
  function turn(to) {
    const next = (to + steps.length) % steps.length;
    if (next===leaf) return;
    const direction = Math.sign(to-leaf);
    leaf = next;
    steps.forEach((step,i) => {
      step.setAttribute('aria-pressed',String(i===leaf));
      document.getElementById(step.getAttribute('aria-controls')).hidden = i!==leaf;
    });
    const format = n => String(n).padStart(2,'0');
    $('#leaf-number').textContent = format(leaf+1)+' / '+format(steps.length);
    if (motion()==='auto' || $('#studio').classList.contains('paused')) return;
    sheet.getAnimations().forEach(animation=>animation.cancel());
    const angle = matchMedia('(max-width:850px)').matches
      ? 'rotateX('+ (direction*15) +'deg)' : 'rotateY('+ (-direction*39) +'deg)';
    sheet.animate([
      {transform:'perspective(1350px) '+angle,opacity:.12,filter:'brightness(.8)'},
      {transform:'perspective(1350px) rotateY(0deg)',opacity:1,filter:'brightness(1)'}
    ],{duration:420,easing:'cubic-bezier(.2,.8,.22,1)'});
  }
  steps.forEach((step,i) => step.onclick=()=>turn(i));
  $('#previous-leaf').onclick = () => turn(leaf-1);
  $('#next-leaf').onclick = () => turn(leaf+1);
  $('#tour').addEventListener('keydown',event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    turn(leaf + (event.key==='ArrowRight'?1:-1));
    if (event.target.closest('.tour-steps')) steps[leaf].focus({preventScroll:true});
  });
  let swipe;
  sheet.addEventListener('pointerdown',event => {
    swipe = null;
    if (!event.isPrimary || event.pointerType!=='touch' ||
        !event.target.closest('article') || event.target.closest('a,button')) return;
    swipe = { x:event.clientX, y:event.clientY, id:event.pointerId };
  });
  sheet.addEventListener('pointercancel',()=>{ swipe=null; });
  sheet.addEventListener('pointerup',event => {
    if (!swipe || event.pointerId!==swipe.id) return;
    const dx=event.clientX-swipe.x, dy=event.clientY-swipe.y;
    swipe=null;
    if (Math.abs(dx)>Math.max(48,Math.abs(dy)*1.6)) turn(leaf-Math.sign(dx));
  });
})();
