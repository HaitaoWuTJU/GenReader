// 创建宿主元素
const host = document.createElement('div');
host.id = 'ai-reader-host';
host.style.position = 'absolute';
host.style.top = '0';
host.style.left = '0';
host.style.zIndex = '2147483647'; // Max Z-Index
host.style.pointerEvents = 'none'; // 默认不阻挡点击
document.body.appendChild(host);

// 创建 Shadow DOM
const shadow = host.attachShadow({ mode: 'open' });

// 注入样式 (CSS) - 尽量还原你提供的 Bar 样式和侧边栏样式
const styleSheet = document.createElement('style');

styleSheet.textContent = `
  /* 通用重置 */
  * { box-sizing: border-box; font-family: sans-serif; }
  
  /* 浮动工具栏容器 */
  #float-bar {
    position: absolute;
    display: none; /* 默认隐藏 */
    background: white;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    border-radius: 8px;
    padding: 4px;
    pointer-events: auto;
    animation: fadeIn 0.2s ease;
    border: 1px solid #e1e3e5;
    z-index: 1000;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(5px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* 你的 HTML 结构对应的简化样式 */
  .rootContainer { display: flex; align-items: center; height: 36px; }
  .actions-container { display: flex; align-items: center; gap: 4px; }
  
  /* 按钮样式 */
  .semi-button {
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    cursor: pointer;
    padding: 6px 10px;
    border-radius: 6px;
    font-size: 13px;
    color: #1c1f23;
    transition: background 0.2s;
  }
  .semi-button:hover { background: #f2f3f5; }
  .semi-button-content { display: flex; align-items: center; gap: 6px; }
  .semi-icon { display: flex; align-items: center; width: 16px; height: 16px; }
  
  /* 侧边栏样式 */
  #sidebar {
    position: fixed;
    top: 0;
    right: 0;
    width: 600px;
    height: 100vh;
    background: white;
    box-shadow: -2px 0 10px rgba(0,0,0,0.1);
    transform: translateX(100%);
    transition: transform 0.3s ease;
    display: flex;
    flex-direction: column;
    pointer-events: auto;
    z-index: 2000;
  }
  #sidebar.open { transform: translateX(0); }
  
  /* 侧边栏头部 */
  .sidebar-header {
    padding: 15px;
    border-bottom: 1px solid #eee;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f9f9f9;
  }
  .close-btn { cursor: pointer; font-size: 20px; color: #666; }
  
  /* 聊天区域 */
  .chat-area { flex: 1; padding: 15px; overflow-y: auto; background: #fff; }
  .message { margin-bottom: 15px; line-height: 1.5; font-size: 14px; }
  .message.user { color: #333; font-weight: bold; margin-bottom: 5px; }
  .message.ai { color: #444; background: #f4f6f8; padding: 10px; border-radius: 8px; }
  .loading { color: #888; font-style: italic; }

  /* 侧边栏开关按钮 (悬浮球) */
  #toggle-sidebar-btn {
    position: fixed;
    bottom: 100px;
    right: 20px;
    width: 40px;
    height: 40px;
    background: #0077fa;
    border-radius: 50%;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 8px rgba(0,0,0,0.2);
    pointer-events: auto;
    z-index: 1500;
    transition: transform 0.2s;
  }
  #toggle-sidebar-btn:hover { transform: scale(1.1); }
`;
styleSheet.textContent += `
  /* Markdown 样式增强 */
  .message.ai p { margin: 0 0 10px 0; }
  .message.ai code { background: #eee; padding: 2px 4px; border-radius: 4px; font-family: monospace; font-size: 0.9em; }
  .message.ai pre { background: #2d2d2d; color: #fff; padding: 10px; border-radius: 6px; overflow-x: auto; }
  .message.ai pre code { background: transparent; color: inherit; padding: 0; }
  .message.ai ul, .message.ai ol { margin: 0 0 10px 20px; padding: 0; }
  .message.ai li { margin-bottom: 4px; }
`;
styleSheet.textContent += `
  /* --- 聊天区域基础 --- */
  .chat-area {
    flex: 1;
    padding: 15px 20px; 
    overflow-y: auto;
    background: #fff;
    display: flex;       /* 开启 Flex 布局 */
    flex-direction: column; /* 垂直排列 */
    gap: 12px;           /* 消息之间的间距 */
  }

  /* --- 消息气泡通用样式 --- */
  .message {
    padding: 15px 15px;
    border-radius: 12px;
    font-size: 14px;
    line-height: 1.6;
    max-width: 95%;       /* 限制最大宽度，防止太宽 */
    word-break: break-word; /* 防止长单词撑破布局 */
    position: relative;
    width: fit-content;   /* 气泡宽度自适应内容 */
  }

  /* --- 用户消息 (右侧、蓝底、白字) --- */
  .message.user {
    align-self: flex-end; /* 在 Flex 容器中靠右对齐 */
    background-color: #0077fa;
    color: white;
    border-bottom-right-radius: 2px; /* 右下角稍微尖一点，像气泡 */
    box-shadow: 0 2px 5px rgba(0, 119, 250, 0.2);
  }

  /* --- AI 消息 (左侧、灰底、黑字) --- */
  .message.ai {
    align-self: flex-start; /* 在 Flex 容器中靠左对齐 */
    background-color: #f4f6f8;
    color: #1f2329;
    border: 1px solid #e1e3e5;
    border-bottom-left-radius: 2px; /* 左下角稍微尖一点 */
  }
  
  /* --- Markdown 内容微调 --- */
  .message.ai p { margin: 0 0 8px 0; }
  .message.ai p:last-child { margin-bottom: 0; }
  /* 让代码块背景在气泡里协调一点 */
  .message.ai pre { background: #282c34; color: #abb2bf; padding: 10px; border-radius: 6px; overflow-x: auto; margin: 5px 0; }
  .message.ai code { background: rgba(0,0,0,0.06); padding: 2px 4px; border-radius: 4px; font-family: monospace; font-size: 0.9em; }
  .message.ai pre code { background: transparent; padding: 0; }
`;
styleSheet.textContent += `
  /* ...之前的样式... */

  /* 拖拽把手 */
  .resizer {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 6px; /* 可点击区域宽度 */
    cursor: ew-resize; /* 显示左右调整的光标 */
    background: transparent;
    z-index: 2001; /* 保证在最上层 */
    transition: background 0.2s;
  }
  
  /* 鼠标悬停或拖拽时高亮 */
  .resizer:hover, .resizer.resizing {
    background: rgba(0, 119, 250, 0.3); /* 浅蓝色指示条 */
  }

  /* 防止拖拽时选中网页文本 */
  body.resizing-cursor {
    cursor: ew-resize !important;
    user-select: none !important;
  }
`;

styleSheet.textContent += `
  /* --- 图片上传相关样式 --- */
  
  /* 底部输入区域容器调整 */
  .input-wrapper {
    display: flex;
    flex-direction: column;
    background: #fff;
    border-top: 1px solid #eee;
    padding: 10px;
  }

  /* 图片预览区域 */
  #image-preview-area {
    display: none; /* 默认隐藏 */
    padding: 0 0 10px 0;
    align-items: flex-start;
  }
  .preview-thumb-box {
    position: relative;
    display: inline-block;
  }
  .preview-thumb {
    max-height: 60px;
    border-radius: 4px;
    border: 1px solid #ddd;
    display: block;
  }
  .remove-img-btn {
    position: absolute;
    top: -6px;
    right: -6px;
    background: #ff4d4f;
    color: white;
    border: none;
    border-radius: 50%;
    width: 18px;
    height: 18px;
    font-size: 12px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* 上传按钮样式 */
  .icon-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 8px;
    border-radius: 4px;
    color: #666;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s;
    margin-right: 5px;
  }
  .icon-btn:hover { background: #f2f3f5; color: #0077fa; }

  /* 聊天记录中的图片样式 */
  .chat-image {
    max-width: 100%;
    border-radius: 8px;
    margin-top: 8px;
    display: block;
    cursor: pointer; /* 可后续加点击放大功能 */
  }
`;

styleSheet.textContent += `
  /* --- 图片悬浮按钮样式 (优化版) --- */
  #img-action-btn {
    position: absolute;
    /* 核心布局：弹性盒子，垂直居中，横向排列 */
    display: flex; 
    align-items: center;
    flex-direction: row;
    gap: 6px; 
    
    /* 强制不换行 */
    white-space: nowrap; 

    /* 外观美化 */
    background: rgba(30, 30, 30, 0.85); /* 深色背景，高对比度 */
    color: #ffffff;
    border-radius: 20px; /* 胶囊圆角 */
    padding: 6px 14px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    z-index: 2147483647; /* 确保最高层级 */
    pointer-events: auto;
    
    /* 动画与特效 */
    transition: all 0.2s ease;
    backdrop-filter: blur(4px); /* 毛玻璃效果 */
    border: 1px solid rgba(255, 255, 255, 0.15);
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  }

  /* 悬停效果 */
  #img-action-btn:hover {
    background: #0077fa; /* 悬停变蓝 */
    transform: translateY(-2px); /* 轻微上浮 */
    box-shadow: 0 6px 16px rgba(0, 119, 250, 0.3);
    border-color: rgba(255, 255, 255, 0.3);
  }
  
  /* 图标微调 */
  #img-action-btn svg {
    display: block; /* 消除 svg 默认间距 */
    opacity: 0.9;
  }
`;

shadow.appendChild(styleSheet);


// --- 1. 构建侧边栏 (Sidebar) ---
const sidebar = document.createElement('div');
sidebar.id = 'sidebar';
sidebar.innerHTML = `
  <div class="resizer" id="resize-handle"></div>
  <div class="sidebar-header">
    <strong>GenReader</strong>
    <div style="display:flex; gap:10px; align-items: center;">
      <span id="clear-btn" style="cursor:pointer; font-size:12px; color:#666;" title="清空对话">清空</span>
      <span class="close-btn" style="cursor:pointer; font-size: 20px;">&times;</span>
    </div>
  </div>
  
  <div class="chat-area" id="chat-container">
    <div class="message ai">Hi, there!</div>
  </div>

  <!-- 新的输入区域包裹器 -->
  <div class="input-wrapper">
    <!-- 图片预览区 -->
    <div id="image-preview-area">
      <div class="preview-thumb-box">
        <img id="image-preview-img" class="preview-thumb" src="">
        <button id="image-remove-btn" class="remove-img-btn">&times;</button>
      </div>
    </div>

    <!-- 输入工具栏 -->
    <div style="display:flex; align-items: flex-end;">
      <!-- 隐藏的文件输入框 -->
      <input type="file" id="img-input" accept="image/*" style="display: none;">
      
      <!-- 上传按钮 (图片图标) -->
      <button id="upload-trigger-btn" class="icon-btn" title="上传图片">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>

      <!-- 文本输入框 -->
      <textarea id="chat-input" placeholder="输入问题 (Shift+Enter 换行)..." 
        style="flex:1; padding:8px; border:1px solid #ddd; border-radius:4px; resize:none; height:38px; min-height:38px; max-height:120px; font-family:inherit;"></textarea>
      
      <!-- 发送按钮 -->
      <button id="send-btn" style="margin-left:5px; padding:0 12px; height:38px; background:#0077fa; color:white; border:none; border-radius:4px; cursor:pointer; display:flex; align-items:center;">发送</button>
    </div>
  </div>
`;
shadow.appendChild(sidebar); // 先添加到 Shadow DOM，确保元素存在

const imgInput = sidebar.querySelector('#img-input');
const uploadBtn = sidebar.querySelector('#upload-trigger-btn');
const previewArea = sidebar.querySelector('#image-preview-area');
const previewImg = sidebar.querySelector('#image-preview-img');
const removeImgBtn = sidebar.querySelector('#image-remove-btn');

// --- 2. 获取 DOM 元素引用 (必须在 appendChild 之后) ---
const chatContainer = sidebar.querySelector('#chat-container');
const chatInput = sidebar.querySelector('#chat-input');
const sendBtn = sidebar.querySelector('#send-btn');
const closeBtn = sidebar.querySelector('.close-btn');
const clearBtn = sidebar.querySelector('#clear-btn');


let currentImageBase64 = null; // 存储待发送图片的 Base64

// 点击图标 -> 触发文件选择
uploadBtn.onclick = () => imgInput.click();

// 监听文件选择
imgInput.onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  // 简单的类型检查
  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件');
    return;
  }

  // 转换为 Base64
  const reader = new FileReader();
  reader.onload = (evt) => {
    currentImageBase64 = evt.target.result;
    // 显示预览
    previewImg.src = currentImageBase64;
    previewArea.style.display = 'block';
    // 输入框聚焦
    chatInput.focus();
  };
  reader.readAsDataURL(file);
};

// 移除图片
removeImgBtn.onclick = () => {
  currentImageBase64 = null;
  imgInput.value = ''; // 清空 input，允许再次选择同一张图
  previewArea.style.display = 'none';
};

// 输入框自适应高度 (可选优化)
chatInput.addEventListener('input', function() {
  this.style.height = 'auto';
  this.style.height = (this.scrollHeight) + 'px';
  if(this.value === '') this.style.height = '38px';
});


let isUserAtBottom = true; // 默认在底部

// 监听滚动事件
chatContainer.addEventListener('scroll', () => {
  const { scrollTop, scrollHeight, clientHeight } = chatContainer;
  // 计算距离底部的距离
  const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
  
  // 设定一个阈值（比如 50px），如果距离底部小于这个值，认为用户想“跟随”最新的消息
  // 如果大于这个值，说明用户正在往上翻看历史
  isUserAtBottom = distanceFromBottom < 30;
});

// --- 3. 历史记录管理逻辑 ---
let chatHistory = []; 

// 保存历史到本地
function saveHistory() {
  chrome.storage.local.set({ 'chat_history': chatHistory });
}

function parseMessageContent(content) {
    // 1. 如果是纯字符串，直接 Markdown 渲染
    if (typeof content === 'string') {
      return (typeof marked !== 'undefined') ? marked.parse(content) : content;
    }
    
    // 2. 如果是数组 (多模态消息)，遍历处理
    if (Array.isArray(content)) {
      let html = '';
      content.forEach(item => {
        if (item.type === 'text') {
          html += (typeof marked !== 'undefined') ? marked.parse(item.text) : item.text;
        } else if (item.type === 'image_url') {
          html += `<img src="${item.image_url.url}" class="chat-image" />`;
        }
      });
      return html;
    }
    
    return '[不支持的消息格式]';
  }
  
  // 修改原有的 renderHistory 函数
  function renderHistory() {
    chatContainer.innerHTML = '';
    
    if (chatHistory.length === 0) {
      chatContainer.innerHTML = '<div class="message ai">Hi, there!</div>';
      return;
    }
    
    chatHistory.forEach(msg => {
      const roleClass = (msg.role === 'assistant' || msg.role === 'ai') ? 'ai' : 'user';
      const div = document.createElement('div');
      div.className = `message ${roleClass}`;
      
      // 使用新的解析函数
      div.innerHTML = parseMessageContent(msg.content);
      
      chatContainer.appendChild(div);
    });
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

// 初始化：加载历史记录
chrome.storage.local.get(['chat_history'], (result) => {
  if (result.chat_history) {
    chatHistory = result.chat_history;
    renderHistory();
  }
});

// --- 4. 事件绑定 ---

// 关闭按钮
closeBtn.onclick = () => sidebar.classList.remove('open');

// 清空按钮
clearBtn.onclick = () => {
  if(confirm('确定要清空所有对话记录吗？')) {
    chatHistory = []; // 清空内存变量
    chrome.storage.local.remove('chat_history'); // 清空存储
    renderHistory(); // 重新渲染（恢复默认提示）
  }
};

// 发送按钮逻辑 (需要配合之前的 streamAI 函数)
sendBtn.addEventListener('click', handleChat);

// 输入框回车发送
// chatInput.addEventListener('keypress', (e) => {
//   if (e.key === 'Enter') handleChat();
// });
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); // 阻止默认换行
      handleChat();
    }
  });
// 这里的 handleChat 需要确保调用 streamAI 时传入 chatHistory
// (请确保你的 content.js 中包含之前写的 handleChat 和 streamAI 函数)




// --- 2. 构建悬浮球 (Toggle Button) ---
const toggleBtn = document.createElement('div');
toggleBtn.id = 'toggle-sidebar-btn';
toggleBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>`;
toggleBtn.onclick = () => sidebar.classList.toggle('open');
shadow.appendChild(toggleBtn);

// --- 3. 构建选词工具栏 (Floating Bar) ---
// 使用你提供的 HTML 结构，稍微简化以适应逻辑
const floatBar = document.createElement('div');
floatBar.id = 'float-bar';
floatBar.innerHTML = `
  <div class="rootContainer">
    <div class="actions-container">
      <div style="padding: 0 8px; display:flex; align-items:center;">
        <img src="https://www.google.com/favicon.ico" width="16" style="opacity:0.7;">
      </div>
      <!-- 解释按钮 -->
      <button class="semi-button" id="btn-explain">
        <span class="semi-button-content">
          <span class="semi-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="none" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M3.25 3.25a2 2 0 0 1 2-2h13.5a2 2 0 0 1 2 2v12.5a2 2 0 0 1-1.257 1.858c-.412.333-.83.898-.83 1.745 0 .429.18.79.441 1.053.198.2.398.301.537.344h.109a1 1 0 0 1 .032 2v.026q-.174 0-.346-.026H6.75a3.5 3.5 0 0 1-3.5-3.5zm13.706 17.5a3.4 3.4 0 0 1-.293-1.397c0-.61.115-1.143.301-1.603H6.75a1.5 1.5 0 0 0 0 3h10.206m1.794-5.054-.087.054H9.25V3.25h9.5zm-13.5.39a3.5 3.5 0 0 1 1.5-.336h.5V3.25h-2z" clip-rule="evenodd"></path></svg>
          </span>
          <span>解释</span>
        </span>
      </button>
      <!-- 新增：润色按钮 -->
      <button class="semi-button" id="btn-polish">
        <span class="semi-button-content">
          <span class="semi-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
          </span>
          <span>润色</span>
        </span>
      </button>
      <!-- 翻译按钮 (示例功能) -->
      <button class="semi-button" id="btn-translate">
        <span class="semi-button-content">
          <span class="semi-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="none" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M7.128 1.894a.97.97 0 0 0-1.422 1.26H2.668a.97.97 0 0 0 0 1.94h1.084c.463 1.217 1.359 2.568 2.45 3.77-1.12.958-2.338 1.561-3.534 1.561a.97.97 0 0 0 0 1.94c1.882 0 3.574-.951 4.926-2.143 1.064.915 2.267 1.684 3.493 2.093a.97.97 0 0 0 .613-1.84c-.899-.3-1.851-.888-2.748-1.643 1.07-1.258 1.885-2.64 2.324-3.739h1.087a.97.97 0 0 0 0-1.939H8.808zm2.017 3.2H5.877c.389.75.97 1.582 1.683 2.381.666-.8 1.209-1.646 1.585-2.382M16.241 1.7a.97.97 0 1 0 0 1.939h3.878v4.363a.97.97 0 0 0 1.939 0V3.639c0-1.07-.868-1.939-1.939-1.939zM7.516 22.06a.97.97 0 0 0 0-1.94H3.638v-4.363a.97.97 0 0 0-1.94 0v4.363c0 1.071.869 1.94 1.94 1.94zm9.695-8.453 1.436 3.605h-2.872zm3.22 8.082-1.011-2.538h-4.418l-1.01 2.538a.97.97 0 1 1-1.802-.718l4.03-10.116c.357-.896 1.625-.896 1.982 0l4.03 10.116a.97.97 0 1 1-1.801.718" clip-rule="evenodd"></path></svg>
          </span>
          <span>翻译</span>
        </span>
      </button>
    </div>
  </div>
`;
shadow.appendChild(floatBar);


const imgBtn = document.createElement('div');
imgBtn.id = 'img-action-btn';
imgBtn.style.display = 'none'; // 初始隐藏
imgBtn.innerHTML = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
  <span>解释图片</span>
`;
shadow.appendChild(imgBtn);

// --- 4. 逻辑处理 ---

let selectedText = '';

// 监听鼠标释放事件，显示/隐藏 Bar
document.addEventListener('mouseup', (e) => {
  // 延迟一点，防止点击自己内部元素时选区丢失问题
  setTimeout(() => {
    const selection = window.getSelection();
    const text = selection.toString().trim();

    // 如果没有文字，或者点击的是我们的 UI 内部，则不处理
    if (!text) {
      // 只有点击在外部才隐藏 bar
      if (e.composedPath()[0] !== host) {
        floatBar.style.display = 'none';
      }
      return;
    }

    // 记录选中的文本
    selectedText = text;

    // 计算位置
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    
    // 考虑页面的滚动
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;

    // 设置 Bar 的位置 (显示在选区上方)
    floatBar.style.left = `${rect.left + scrollX}px`;
    floatBar.style.top = `${rect.top + scrollY - 45}px`; // 上移 45px
    floatBar.style.display = 'block';
  }, 10);
});

// 防止点击 Bar 时取消选中
floatBar.addEventListener('mousedown', (e) => {
  e.preventDefault();
  e.stopPropagation();
});

// --- API 调用核心函数 ---
function streamAI(messages, onChunk, onDone) {
    chrome.storage.sync.get(['apiUrl', 'apiKey', 'modelName'], (config) => {
      const apiKey = config.apiKey;
      // 修正 URL，确保没有重复 path
      let baseUrl = config.apiUrl || 'https://api.openai.com/v1';
      if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);
  
      const model = config.modelName || 'gpt-3.5-turbo';
  
      // 建立长连接
      const port = chrome.runtime.connect({ name: 'ai-stream' });
      
      // 发送请求指令
      port.postMessage({
        action: "chat_stream",
        apiUrl: baseUrl,
        apiKey: apiKey,
        model: model,
        messages: messages
      });
  
      // 监听返回
      port.onMessage.addListener((msg) => {
        if (msg.type === 'CHUNK') {
          onChunk(msg.content);
        } else if (msg.type === 'DONE') {
          port.disconnect();
          if (onDone) onDone();
        } else if (msg.type === 'ERROR') {
          onChunk(`\n[出错: ${msg.error}]`);
          port.disconnect();
        }
      });
    });
  }


// --- 平滑打字机效果处理器 ---
function createTypewriter(element, onComplete) {
    let buffer = '';      // 蓄水池：存储网络发来的所有文本
    let displayed = '';   // 已显示：屏幕上已经看到的文本
    let isRunning = false;
    let timer = null;
  
    // 配置速度
    const SPEED_MS = 20;  // 打字间隔 (毫秒)，越小越快
    const CHARS_PER_TICK = 6; // 每次显示多少字符 (如果觉得太慢可以改成 2 或 3)
  
    // 渲染循环
    const loop = () => {
      // 如果已显示的长度 小于 缓冲区的长度，说明还有字没打完
      if (displayed.length < buffer.length) {
        // 从缓冲区取出 N 个字符
        const nextChunk = buffer.slice(displayed.length, displayed.length + CHARS_PER_TICK);
        displayed += nextChunk;
        
        // 渲染 Markdown
        // 注意：这里用 marked.parse 渲染整个字符串
        element.innerHTML = marked.parse(displayed); 
        
        // 自动滚动
        // element.parentElement.scrollTop = element.parentElement.scrollHeight;
        if (isUserAtBottom) {
            element.parentElement.scrollTop = element.parentElement.scrollHeight;
          }

        // 继续下一轮
        timer = setTimeout(loop, SPEED_MS);
      } else {
        // 缓冲区空了，暂停循环
        isRunning = false;
        // 如果网络请求也结束了，调用完成回调
        if (onComplete && window.currentStreamDone) {
           onComplete();
        }
      }
    };
  
    return {
      // 接收网络数据
      append: (chunk) => {
        buffer += chunk;
        if (!isRunning) {
          isRunning = true;
          loop();
        }
      },
      // 标记网络传输结束
      done: () => {
        window.currentStreamDone = true;
        // 如果此时已经没有在跑循环了（说明缓冲区刚好空了），直接完成
        if (!isRunning && onComplete) {
          onComplete();
        }
      }
    };
  }

// 添加消息到聊天窗
function addMessage(text, type) {
  const div = document.createElement('div');
  div.className = `message ${type}`;
  div.textContent = text;
  chatContainer.appendChild(div);
  isUserAtBottom = true; 
  chatContainer.scrollTop = chatContainer.scrollHeight;
  return div;
}

// 处理“解释”按钮点击

shadow.getElementById('btn-explain').addEventListener('click', () => {
    if (!selectedText) return;
    sidebar.classList.add('open');
    floatBar.style.display = 'none';
    
    const prompt = `请解释以下文本：\n\n${selectedText}`;
    
    // 1. 用户侧虽然不显示这个 prompt 文本框，但在历史记录里需要记一笔
    // 或者你可以简化，只把 prompt 当作一次性的 System/User 消息，不存入可见历史
    // 但为了保持对话连续，建议存入：
    
    chatHistory.push({ role: "user", content: prompt }); 
    addMessage(`解释选中文本：${selectedText}`, 'user'); // UI 上显示简略信息
    
    const aiMsgDiv = addMessage('', 'ai');

    window.currentStreamDone = false;
      const typewriter = createTypewriter(aiMsgDiv, null);
      let fullResponseText = "";

      streamAI(chatHistory, 
        (chunk) => {
          fullResponseText += chunk;
          typewriter.append(chunk);
        },
        () => {
          typewriter.done();
          chatHistory.push({ role: "assistant", content: fullResponseText });
          saveHistory();
        }
      );
  });

  shadow.getElementById('btn-polish').addEventListener('click', () => {
    if (!selectedText) return;
    
    // 1. 打开侧边栏并隐藏浮动条
    sidebar.classList.add('open');
    floatBar.style.display = 'none';
    
    // 2. 构建专门的学术润色 Prompt
    const prompt = `请作为一名资深的学术编辑，优化并润色以下论文片段。要求：
1. 保持原意不变，但使表达更加学术、专业、流畅，符合学术论文的写作风格。
2. 纠正潜在的语法错误。
3. 如果原文逻辑不清，尝试理顺逻辑。
4. 给出每一点修改原因。

待修改文本：
${selectedText}`;
    
    // 3. 将用户操作存入历史并显示在界面上
    // 为了界面整洁，用户气泡只显示简略信息，实际发给 AI 的是完整 Prompt
    chatHistory.push({ role: "user", content: prompt }); 
    addMessage(`润色论文片段：\n"${selectedText.substring(0, 50)}${selectedText.length > 50 ? '...' : ''}"`, 'user');
    
    // 4. 创建 AI 回复容器
    const aiMsgDiv = addMessage('', 'ai');

    // 5. 启动流式请求和平滑渲染
    window.currentStreamDone = false;
    const typewriter = createTypewriter(aiMsgDiv, null);
    let fullResponseText = "";

    streamAI(chatHistory, 
      (chunk) => {
        fullResponseText += chunk;
        typewriter.append(chunk);
      },
      () => {
        typewriter.done();
        // 请求结束后保存 AI 的回复到历史
        chatHistory.push({ role: "assistant", content: fullResponseText });
        saveHistory();
      }
    );
});

// 处理“翻译”按钮点击
shadow.getElementById('btn-translate').addEventListener('click', async () => {
  if (!selectedText) return;
  sidebar.classList.add('open');
  floatBar.style.display = 'none';

  addMessage(`翻译: "${selectedText}"`, 'user');
  
  const aiMsgDiv = addMessage('', 'ai');
  let fullText = ""; 

  const prompt = `请将以下文本翻译成中文（如果是中文则翻译成英文）：\n\n${selectedText}`;

  streamAI([{ role: "user", content: prompt }], 
    (chunk) => {
      fullText += chunk;
      // 实时渲染 Markdown
      aiMsgDiv.innerHTML = marked.parse(fullText); 
      // 自动滚动到底部
      chatContainer.scrollTop = chatContainer.scrollHeight;
    },
    () => {
      console.log("Stream finished");
    }
  );
});


// async function handleChat() {
//     const text = chatInput.value.trim();
//     if (!text) return;
    
//     // 1. 用户消息上屏 & 存入历史
//     addMessage(text, 'user');
//     chatInput.value = '';
//     chatHistory.push({ role: "user", content: text });
//     saveHistory(); // 保存用户提问
  
//     // 2. 创建 AI 消息容器
//     const aiMsgDiv = addMessage('', 'ai');
//     let fullText = "";
  
//     // 3. 发送请求时，传入整个 chatHistory
//     streamAI(chatHistory, 
//       (chunk) => {
//         fullText += chunk;
//         aiMsgDiv.innerHTML = marked.parse(fullText);
//         chatContainer.scrollTop = chatContainer.scrollHeight;
//       },
//       () => {
//         // 4. 流式传输结束：存入历史 & 保存
//         chatHistory.push({ role: "assistant", content: fullText });
//         saveHistory(); 
//       }
//     );
//   }
// async function handleChat() {
//     const text = chatInput.value.trim();
//     if (!text) return;
  
//     // 1. 用户消息上屏
//     addMessage(text, 'user');
//     chatInput.value = '';
//     chatHistory.push({ role: "user", content: text });
//     saveHistory();
  
//     // 2. 创建 AI 消息容器
//     const aiMsgDiv = addMessage('', 'ai');
    
//     // --- 使用平滑渲染器 ---
//     window.currentStreamDone = false; // 重置结束标记
//     const typewriter = createTypewriter(aiMsgDiv, () => {
//       // 打字机彻底跑完后的回调：保存历史
//       chatHistory.push({ role: "assistant", content: aiMsgDiv.innerText }); // 注意：这里简单起见存了文本，严谨点应该存 markdown 源码
//       // 更严谨的做法是让 typewriter 暴露 buffer
//       // 但为了不改动太多，我们在下面手动维护一个 fullResponseText
//       saveHistory();
//     });
    
//     let fullResponseText = ""; // 单独维护一份纯文本用于存历史
  
//     // 3. 发起请求
//     streamAI(chatHistory, 
//       (chunk) => {
//         fullResponseText += chunk;
//         typewriter.append(chunk); // 把数据喂给打字机
//       },
//       () => {
//         typewriter.done(); // 告诉打字机：水管没水了，排空缓冲区就行
        
//         // 修正：上面的 saveHistory 有个小问题，因为打字机是异步的
//         // 我们重新覆盖一下历史记录的逻辑
//         // 其实 createTypewriter 内部很难传出 fullText，
//         // 我们在这里直接更新历史记录比较安全，虽然此时屏幕上可能字还没打完，但不影响存储
//         chatHistory.push({ role: "assistant", content: fullResponseText });
//         saveHistory();
//       }
//     );
//   }
async function handleChat() {
    const text = chatInput.value.trim();
    
    // 只有既没有文字也没有图片时才拦截
    if (!text && !currentImageBase64) return;
  
    // --- 1. 构造用户消息对象 ---
    let userMsgObj;
    
    if (currentImageBase64) {
      // 多模态消息结构
      userMsgObj = {
        role: "user",
        content: [
          { type: "text", text: text },
          { type: "image_url", image_url: { url: currentImageBase64 } }
        ]
      };
    } else {
      // 纯文本结构
      userMsgObj = {
        role: "user",
        content: text
      };
    }
  
    // --- 2. 界面上屏 ---
    // 创建气泡 div
    const userDiv = document.createElement('div');
    userDiv.className = 'message user';
    
    // 手动渲染内容进气泡
    if (currentImageBase64) {
      // 先显示文字
      if(text) userDiv.innerHTML += `<div>${text}</div>`;
      // 再显示图片
      const img = document.createElement('img');
      img.src = currentImageBase64;
      img.className = 'chat-image';
      userDiv.appendChild(img);
    } else {
      userDiv.textContent = text;
    }
    
    chatContainer.appendChild(userDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  
    // --- 3. 清理输入状态 ---
    chatInput.value = '';
    chatInput.style.height = '38px'; // 重置高度
    if (currentImageBase64) {
      currentImageBase64 = null;
      previewArea.style.display = 'none';
      imgInput.value = '';
    }
  
    // --- 4. 存入历史并发送 ---
    chatHistory.push(userMsgObj);
    saveHistory(); // 注意：Base64 会占用较多存储空间，建议在该场景下提醒用户或限制历史长度
  
    // 创建 AI 回复容器
    const aiMsgDiv = addMessage('', 'ai');
    
    // 重置流式状态
    window.currentStreamDone = false;
    const typewriter = createTypewriter(aiMsgDiv, () => {
        // 结束回调
    });
    
    let fullResponseText = "";
  
    streamAI(chatHistory, 
      (chunk) => {
        fullResponseText += chunk;
        typewriter.append(chunk);
      },
      () => {
        typewriter.done();
        chatHistory.push({ role: "assistant", content: fullResponseText });
        saveHistory();
      }
    );
  }

// --- 5. 侧边栏拖拽调整宽度逻辑 ---
const resizer = sidebar.querySelector('#resize-handle');
let isResizing = false;

// 1. 鼠标按下：开始拖拽
resizer.addEventListener('mousedown', (e) => {
  isResizing = true;
  resizer.classList.add('resizing'); // 保持高亮
  document.body.classList.add('resizing-cursor'); // 强制光标样式
  e.preventDefault(); // 防止文字选中
});

// 2. 鼠标移动：计算新宽度 (绑定在 document 上，防止鼠标移出侧边栏失效)
document.addEventListener('mousemove', (e) => {
  if (!isResizing) return;

  // 计算新宽度 = 浏览器窗口总宽度 - 鼠标当前的 X 坐标
  const newWidth = document.body.clientWidth - e.clientX;

  // 设置最小和最大宽度限制
  if (newWidth > 300 && newWidth < document.body.clientWidth * 0.8) {
    sidebar.style.width = `${newWidth}px`;
  }
});

// 3. 鼠标松开：停止拖拽
document.addEventListener('mouseup', () => {
  if (isResizing) {
    isResizing = false;
    resizer.classList.remove('resizing');
    document.body.classList.remove('resizing-cursor');
  }
});






let currentHoveredImg = null; // 当前正在悬停的图片元素
let hideBtnTimer = null;      // 用于防抖的定时器

// 1. 辅助函数：将图片转为 Base64
// 这一点非常重要，因为很多网页图片有防盗链或需要Cookie，
// 直接把 url 发给 AI 可能无法读取，转成 Base64 最稳妥。
function convertImgToBase64(imgElement) {
    return new Promise((resolve, reject) => {
      const src = imgElement.src;
  
      // 1. 如果是 Base64 原生图片，直接返回
      if (src.startsWith('data:image')) {
        resolve(src);
        return;
      }
  
      // 2. 发送消息给 background.js 请求下载并转换
      try {
        chrome.runtime.sendMessage({ 
          action: 'fetch_image_blob', 
          url: src 
        }, (response) => {
          // 检查 Chrome 运行时错误 (例如后台脚本未运行)
          if (chrome.runtime.lastError) {
              console.warn("Background communication error:", chrome.runtime.lastError);
              // 降级：如果后台挂了，试着直接返回链接（虽然可能读不到像素，但至少不崩）
              resolve(src); 
              return;
          }
  
          if (response && response.success) {
            resolve(response.data); // 成功拿到 Base64
          } else {
            console.error("图片转换失败:", response ? response.error : "Unknown error");
            // 失败降级：返回原始链接，碰碰运气看 AI 能不能直接读 URL
            resolve(src);
          }
        });
      } catch (e) {
         // 极少数情况下的容错
         resolve(src);
      }
    });
  }

// 2. 监听页面的 mouseover 事件 (事件委托)
document.addEventListener('mouseover', (e) => {
    const target = e.target;
    
    // 检查是否是图片
    if (target.tagName === 'IMG') {
        // 过滤掉太小的图标、头像等 (例如小于 100x100)
        const rect = target.getBoundingClientRect();
        if (rect.width < 100 || rect.height < 100) return;

        // 清除隐藏定时器
        if (hideBtnTimer) clearTimeout(hideBtnTimer);

        currentHoveredImg = target;

        // 计算按钮位置 (显示在图片右上角)
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;
        
        // 按钮显示在图片右上角内侧
        imgBtn.style.left = `${rect.right + scrollX - 110}px`; 
        imgBtn.style.top = `${rect.top + scrollY + 10}px`;
        imgBtn.style.display = 'flex';
    }
});

// 3. 监听页面的 mouseout 事件
document.addEventListener('mouseout', (e) => {
    // 如果离开的是图片
    if (e.target.tagName === 'IMG') {
        // 延迟隐藏，给用户时间把鼠标移动到按钮上
        hideBtnTimer = setTimeout(() => {
            // 检查鼠标是否在按钮上 (利用 Shadow DOM 的结构)
            // 这里简单处理：直接隐藏，因为如果鼠标进了 Shadow DOM，
            // 外部的 mouseout 已经触发完毕。我们需要在 Shadow DOM 内部也做处理。
            imgBtn.style.display = 'none';
            currentHoveredImg = null;
        }, 300);
    }
});

// 4. 防止鼠标移动到按钮上时按钮消失
imgBtn.addEventListener('mouseenter', () => {
    if (hideBtnTimer) clearTimeout(hideBtnTimer);
});

imgBtn.addEventListener('mouseleave', () => {
    hideBtnTimer = setTimeout(() => {
        imgBtn.style.display = 'none';
        currentHoveredImg = null;
    }, 300);
});

// 5. 点击“解释图片”按钮
imgBtn.addEventListener('click', async (e) => {
    e.stopPropagation(); // 防止触发图片链接跳转
    if (!currentHoveredImg) return;

    // 隐藏按钮
    imgBtn.style.display = 'none';

    // 1. 打开侧边栏
    sidebar.classList.add('open');
    
    // 2. 显示加载提示
    addMessage('正在解析图片...', 'user');

    try {
        // 3. 获取 Base64
        const base64Data = await convertImgToBase64(currentHoveredImg);
        
        // 4. 构造 Prompt
        const prompt = "请详细分析这张图片的内容。";

        // 5. 存入历史 (符合 Vision API 格式)
        const messageObj = {
            role: "user",
            content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: base64Data } }
            ]
        };
        
        chatHistory.push(messageObj);
        saveHistory();

        // 6. 界面上显示图片预览
        const imgPreview = document.createElement('img');
        imgPreview.src = base64Data;
        imgPreview.style.maxWidth = '100%';
        imgPreview.style.borderRadius = '8px';
        imgPreview.style.marginTop = '10px';
        // 找到刚才添加的 '正在获取图片...' 消息，替换内容或者追加
        // 这里简单起见，我们追加一个新的 AI 思考气泡
        
        // 创建 AI 回复容器
        const aiMsgDiv = addMessage('', 'ai');
        
        // 在 AI 回复上方插入用户的图片预览 (视觉上模拟用户发的图)
        // 也可以直接插到 chatContainer 最后
        const userImgDiv = document.createElement('div');
        userImgDiv.className = 'message user';
        userImgDiv.style.background = 'transparent';
        userImgDiv.style.padding = '0';
        userImgDiv.style.boxShadow = 'none';
        userImgDiv.appendChild(imgPreview);
        // 将图片插在 AI 回复之前
        chatContainer.insertBefore(userImgDiv, aiMsgDiv);
        
        // 滚动到底部
        chatContainer.scrollTop = chatContainer.scrollHeight;

        // 7. 发送请求
        window.currentStreamDone = false;
        const typewriter = createTypewriter(aiMsgDiv, () => {
             // 结束回调
        });
        
        let fullResponseText = "";

        streamAI(chatHistory, 
            (chunk) => {
                fullResponseText += chunk;
                typewriter.append(chunk);
            },
            () => {
                typewriter.done();
                chatHistory.push({ role: "assistant", content: fullResponseText });
                saveHistory();
            }
        );

    } catch (err) {
        console.error(err);
        addMessage(`图片读取失败: ${err.message}`, 'ai');
    }
});