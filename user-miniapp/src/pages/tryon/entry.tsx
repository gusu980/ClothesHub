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
    return <div className="empty"><div className="icon">🔍</div>请先选择商品<button className="btn btn-outline btn-small" style={{marginTop:12}} onClick={()=>navigate('/home')}>返回</button></div>;
  }

  return (
    <div>
      <div className="page-header"><button className="btn btn-outline btn-small" onClick={()=>navigate(-1)}>← 返回</button><h2 style={{marginTop:8}}>✨ 在线试衣</h2></div>

      <div className="card" style={{textAlign:'center',padding:20}}>
        <div style={{fontSize:48,marginBottom:8}}>✨</div>
        <div style={{fontSize:14,color:'#666',marginBottom:12}}>剩余试衣次数</div>
        <div style={{fontSize:36,fontWeight:700,color:'#ff4d8f'}}>{credits}</div>
        {credits===0 && <button className="btn btn-primary" style={{marginTop:12}} onClick={()=>{setCredits(watchAdForCredit());}}>📺 看广告免费解锁1次</button>}
      </div>

      {step===0 && credits>0 && (
        <div className="card">
          <h3 style={{fontSize:14,marginBottom:8}}>Step 1: 选择试穿商品</h3>
          {product ? (
            <div className="flex-between" style={{padding:8,background:'#f8f0ff',borderRadius:8}}>
              <div><div style={{fontSize:13}}>{product.name}</div><div style={{fontSize:11,color:'#999'}}>¥{product.price}</div></div>
              <span className="tag tag-pink">已选</span>
            </div>
          ) : <p style={{fontSize:12,color:'#999'}}>请从商品详情页进入试衣</p>}
        </div>
      )}

      {step===1 && (
        <div className="card">
          <h3 style={{fontSize:14,marginBottom:8}}>Step 2: 选择模特</h3>
          <div className="flex-row" style={{gap:12}}>
            <div onClick={()=>setModelType('preset')} style={{flex:1,padding:16,textAlign:'center',borderRadius:8,cursor:'pointer',border:modelType==='preset'?'2px solid #ff4d8f':'2px solid #eee'}}>
              <div style={{fontSize:40}}>👩</div><div style={{fontSize:12,marginTop:4}}>预设模特</div>
            </div>
            <div onClick={()=>setModelType('upload')} style={{flex:1,padding:16,textAlign:'center',borderRadius:8,cursor:'pointer',border:modelType==='upload'?'2px solid #ff4d8f':'2px solid #eee'}}>
              <div style={{fontSize:40}}>📷</div><div style={{fontSize:12,marginTop:4}}>上传照片</div>
            </div>
          </div>
        </div>
      )}

      {step===2 && !resultReady && (
        <div className="card" style={{textAlign:'center',padding:30}}>
          <div style={{fontSize:48}}>🪄</div>
          <p style={{fontSize:14,color:'#666',marginTop:12}}>AI 正在为您生成试衣效果...</p>
          <div style={{marginTop:16,width:'100%',height:4,background:'#f0f0f0',borderRadius:2,overflow:'hidden'}}>
            <div style={{width:'60%',height:'100%',background:'linear-gradient(90deg,#ff4d8f,#ff8a65)',borderRadius:2,animation:'loading 1.5s infinite'}}></div>
          </div>
        </div>
      )}

      {step===2 && resultReady && (
        <div className="card" style={{textAlign:'center'}}>
          <h3 style={{fontSize:14,marginBottom:12}}>试衣效果</h3>
          <div style={{width:'100%',height:400,background:'linear-gradient(135deg,#f5f0ff,#fff0f5)',borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:80}}>👗✨</div>
          <div className="flex-row" style={{marginTop:12}}>
            <button className="btn btn-outline" style={{flex:1}} onClick={()=>navigate(`/products/${product?.id}`)}>立即购买</button>
            <button className="btn btn-primary" style={{flex:1}}>分享效果</button>
          </div>
        </div>
      )}

      {step < 2 && (
        <div style={{padding:'0 12px'}}>
          <button className="btn btn-primary" onClick={()=>{
            if(step===0 && product && credits>0){setStep(1);}
            else if(step===1){useTryonCredit();setStep(2);setCredits(getTryonCredits());setTimeout(()=>setResultReady(true),2000);}
          }} disabled={credits<=0||!product}>
            {step===0?'下一步：选择模特':step===1?'开始试衣（消耗1次）':'处理中...'}
          </button>
        </div>
      )}

      <div className="card" style={{marginTop:12}}>
        <h3 style={{fontSize:14,marginBottom:8}}>获取更多试衣次数</h3>
        {[
          {action:'看15秒激励广告',reward:'+1次'},
          {action:'每日首次分享试衣结果',reward:'+1次'},
          {action:'邀请好友注册',reward:'+3次'},
          {action:'购买商品后',reward:'+2次'},
        ].map((r,i)=>(<div key={i} className="flex-between" style={{padding:'6px 0',borderBottom:'1px solid #f5f5f5'}}><span style={{fontSize:12}}>{r.action}</span><span className="tag tag-pink">{r.reward}</span></div>))}
      </div>
    </div>
  );
}
