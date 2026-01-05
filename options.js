document.addEventListener('DOMContentLoaded', () => {
    // 加载已保存的设置
    chrome.storage.sync.get(['apiUrl', 'apiKey', 'modelName'], (items) => {
      if (items.apiUrl) document.getElementById('apiUrl').value = items.apiUrl;
      if (items.apiKey) document.getElementById('apiKey').value = items.apiKey;
      if (items.modelName) document.getElementById('modelName').value = items.modelName;
    });
  
    // 保存设置
    document.getElementById('saveBtn').addEventListener('click', () => {
      const apiUrl = document.getElementById('apiUrl').value.replace(/\/$/, ''); // 去除末尾斜杠
      const apiKey = document.getElementById('apiKey').value;
      const modelName = document.getElementById('modelName').value || 'gpt-3.5-turbo';
  
      chrome.storage.sync.set({
        apiUrl: apiUrl || 'https://api.openai.com/v1',
        apiKey: apiKey,
        modelName: modelName
      }, () => {
        const status = document.getElementById('status');
        status.style.display = 'block';
        setTimeout(() => { status.style.display = 'none'; }, 2000);
      });
    });
  });