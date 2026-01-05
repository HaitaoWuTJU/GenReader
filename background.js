// background.js

chrome.runtime.onConnect.addListener((port) => {
    if (port.name !== "ai-stream") return;
  
    port.onMessage.addListener(async (msg) => {
      if (msg.action === "chat_stream") {
        try {
          const response = await fetch(`${msg.apiUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${msg.apiKey}`
            },
            body: JSON.stringify({
              model: msg.model,
              messages: msg.messages,
              stream: true // 关键：开启流式模式
            })
          });
  
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
  
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              port.postMessage({ type: 'DONE' });
              break;
            }
  
            const chunk = decoder.decode(value);
            // 解析 OpenAI 格式的 stream 数据 (data: {...})
            const lines = chunk.split('\n');
            
            for (const line of lines) {
              if (line.trim() === '') continue;
              if (line.trim() === 'data: [DONE]') continue;
              
              if (line.startsWith('data: ')) {
                try {
                  const jsonStr = line.replace('data: ', '');
                  const data = JSON.parse(jsonStr);
                  const content = data.choices?.[0]?.delta?.content;
                  
                  if (content) {
                    port.postMessage({ type: 'CHUNK', content: content });
                  }
                } catch (e) {
                  console.error('Json parse error', e);
                }
              }
            }
          }
        } catch (error) {
          port.postMessage({ type: 'ERROR', error: error.message });
        }
      }
    });
  });


chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
if (request.action === 'fetch_image_blob') {
    // 使用 fetch 获取图片
    fetch(request.url)
    .then(response => response.blob())
    .then(blob => {
        // 将 Blob 转换为 Base64
        const reader = new FileReader();
        reader.onloadend = () => {
        // 成功：返回 Base64 字符串
        sendResponse({ success: true, data: reader.result });
        };
        reader.onerror = () => {
        sendResponse({ success: false, error: 'Failed to read blob' });
        };
        reader.readAsDataURL(blob);
    })
    .catch(error => {
        console.error('Fetch error:', error);
        sendResponse({ success: false, error: error.message });
    });

    return true; // 必须返回 true，表示我们将异步发送响应
}
});