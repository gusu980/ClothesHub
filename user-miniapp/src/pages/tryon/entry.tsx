import { View, Text, Button } from '@tarojs/components';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getProduct, getTryonCredits, watchAdForCredit, useTryonCredit } from '../../mock/data';

export default function TryonEntryPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const productId = Number(searchParams.get('productId')) || 0;
  const [credits, setCredits] = useState(getTryonCredits());
  const [step, setStep] = useState(0);
  const [modelType, setModelType] = useState('preset');
  const [resultReady, setResultReady] = useState(false);

  const product = productId ? getProduct(productId) : null;

  if (!product && productId) {
    return (
      <View className="empty">
        <View className="icon"><Text>🔍</Text></View>
        <Text>请先选择商品</Text>
        <Button className="btn btn-outline btn-small" style={{ marginTop: 12 }} onClick={() => navigate('/home')}>返回</Button>
      </View>
    );
  }

  return (
    <View>
      <View className="page-header">
        <Button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>← 返回</Button>
        <Text style={{ marginTop: 8, fontSize: 18, color: '#333', fontWeight: 700 }}>✨ 在线试衣</Text>
      </View>

      <View className="card" style={{ textAlign: 'center', padding: 20 }}>
        <View style={{ fontSize: 48, marginBottom: 8 }}><Text>✨</Text></View>
        <View style={{ fontSize: 14, color: '#666', marginBottom: 12 }}><Text>剩余试衣次数</Text></View>
        <View style={{ fontSize: 36, fontWeight: 700, color: '#ff4d8f' }}><Text>{credits}</Text></View>
        {credits === 0 && <Button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => { setCredits(watchAdForCredit()); }}>📺 看广告免费解锁1次</Button>}
      </View>

      {step === 0 && credits > 0 && (
        <View className="card">
          <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: 700 }}>Step 1: 选择试穿商品</Text>
          {product ? (
            <View className="flex-between" style={{ padding: 8, background: '#f8f0ff', borderRadius: 8 }}>
              <View>
                <View style={{ fontSize: 13 }}><Text>{product.name}</Text></View>
                <View style={{ fontSize: 11, color: '#999' }}><Text>¥{product.price}</Text></View>
              </View>
              <Text className="tag tag-pink">已选</Text>
            </View>
          ) : <Text style={{ fontSize: 12, color: '#999' }}>请从商品详情页进入试衣</Text>}
        </View>
      )}

      {step === 1 && (
        <View className="card">
          <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: 700 }}>Step 2: 选择模特</Text>
          <View className="flex-row" style={{ gap: 12 }}>
            <View onClick={() => setModelType('preset')} style={{ flex: 1, padding: 16, textAlign: 'center', borderRadius: 8, border: modelType === 'preset' ? '2px solid #ff4d8f' : '2px solid #eee' }}>
              <View style={{ fontSize: 40 }}><Text>👩</Text></View>
              <View style={{ fontSize: 12, marginTop: 4 }}><Text>预设模特</Text></View>
            </View>
            <View onClick={() => setModelType('upload')} style={{ flex: 1, padding: 16, textAlign: 'center', borderRadius: 8, border: modelType === 'upload' ? '2px solid #ff4d8f' : '2px solid #eee' }}>
              <View style={{ fontSize: 40 }}><Text>📷</Text></View>
              <View style={{ fontSize: 12, marginTop: 4 }}><Text>上传照片</Text></View>
            </View>
          </View>
        </View>
      )}

      {step === 2 && !resultReady && (
        <View className="card" style={{ textAlign: 'center', padding: 30 }}>
          <View style={{ fontSize: 48 }}><Text>🪄</Text></View>
          <Text style={{ fontSize: 14, color: '#666', marginTop: 12 }}>AI 正在为您生成试衣效果...</Text>
          <View style={{ marginTop: 16, width: '100%', height: 4, background: '#f0f0f0', borderRadius: 2, overflow: 'hidden' }}>
            <View style={{ width: '60%', height: '100%', background: 'linear-gradient(90deg,#ff4d8f,#ff8a65)', borderRadius: 2 }} />
          </View>
        </View>
      )}

      {step === 2 && resultReady && (
        <View className="card" style={{ textAlign: 'center' }}>
          <Text style={{ fontSize: 14, marginBottom: 12, fontWeight: 700 }}>试衣效果</Text>
          <View style={{ width: '100%', height: 400, background: 'linear-gradient(135deg,#f5f0ff,#fff0f5)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 }}>
            <Text>👗✨</Text>
          </View>
          <View className="flex-row" style={{ marginTop: 12 }}>
            <Button className="btn btn-outline" style={{ flex: 1 }} onClick={() => navigate(`/products/${product?.id}`)}>立即购买</Button>
            <Button className="btn btn-primary" style={{ flex: 1 }}>分享效果</Button>
          </View>
        </View>
      )}

      {step < 2 && (
        <View style={{ padding: '0 12px' }}>
          <Button className="btn btn-primary" onClick={() => {
            if (step === 0 && product && credits > 0) { setStep(1); }
            else if (step === 1) { useTryonCredit(); setStep(2); setCredits(getTryonCredits()); setTimeout(() => setResultReady(true), 2000); }
          }} disabled={credits <= 0 || !product}>
            {step === 0 ? '下一步：选择模特' : step === 1 ? '开始试衣（消耗1次）' : '处理中...'}
          </Button>
        </View>
      )}

      <View className="card" style={{ marginTop: 12 }}>
        <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: 700 }}>获取更多试衣次数</Text>
        {[
          { action: '看15秒激励广告', reward: '+1次' },
          { action: '每日首次分享试衣结果', reward: '+1次' },
          { action: '邀请好友注册', reward: '+3次' },
          { action: '购买商品后', reward: '+2次' },
        ].map((r, i) => (
          <View key={i} className="flex-between" style={{ padding: '6px 0', borderBottom: '1px solid #f5f5f5' }}>
            <Text style={{ fontSize: 12 }}>{r.action}</Text>
            <Text className="tag tag-pink">{r.reward}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
