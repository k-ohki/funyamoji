const WebSocket = require('ws');
const { Buffer } = require('buffer');

// WebSocketサーバーをポート10000で作成
const wss = new WebSocket.Server({ port: 10000 });

// メッセージ履歴を保存する配列（最大1000件）
const messageHistory = [];

const MAX_HISTORY = 1000;

wss.on('connection', (ws) => {
  console.log('クライアントが接続しました。');

  // 過去のメッセージを接続したクライアントに送信
  messageHistory.forEach((message) => {
    ws.send(message);
  });

  // 接続している全てのクライアントにメッセージを送信する関数
  const broadcast = (data) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  };

  // クライアントからメッセージを受け取ったときの処理
  ws.on('message', (message) => {
    try {
      const buffer = Buffer.from(message, 'utf8');
      const text = buffer.toString('utf8');
      console.log('受信したメッセージ: ', text);
      
      // JSONの場合はそのまま保存・送信、そうでない場合はシステムメッセージとして扱う
      let messageToSave;
      try {
        // JSONとして解析を試みる
        JSON.parse(text);
        messageToSave = text; // 有効なJSONならそのまま保存
      } catch (e) {
        // JSONでない場合はシステムメッセージとして扱う
        messageToSave = `システム: ${text}`;
      }

      // メッセージを履歴に追加
      messageHistory.push(messageToSave);

      // メッセージ履歴が上限を超えたら古いものを削除
      if (messageHistory.length > MAX_HISTORY) {
        messageHistory.shift();
      }

      // 全てのクライアントにメッセージを送信
      broadcast(messageToSave);
    } catch (e) {
      console.error('メッセージ処理中にエラーが発生しました:', e);
    }
  });

  // 接続終了時
  ws.on('close', () => {
    console.log('クライアントが切断しました。');
  });

  // 初回接続時にクライアントへメッセージ送信
  ws.send('システム: チャットサーバーに接続されました。');
});

console.log('WebSocketチャットサーバーがポート10000で起動中...');
