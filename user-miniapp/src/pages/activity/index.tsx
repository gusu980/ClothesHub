import { useNavigate } from 'react-router-dom';

export default function ActivityPage() {
  const navigate = useNavigate();
  return (
    <div>
      <div className="page-header"><button className="btn btn-outline btn-small" onClick={()=>navigate(-1)}>← 返回</button><h2 style={{marginTop:8}}>活动专区</h2></div>
      <div className="card" style={{textAlign:'center',padding:30,background:'linear-gradient(135deg,#ff4d8f,#ff8a65)',color:'#fff'}}>
        <div style={{fontSize:40}}>🎉</div><h3 style={{fontSize:18,marginTop:8}}>618年中大促</h3><p style={{fontSize:13,opacity:0.8}}>全场满200减30 · 新品8折</p><p style={{fontSize:12,opacity:0.7}}>2026.06.01 - 2026.06.18</p>
      </div>
      <div className="card"><h3 style={{fontSize:14,marginBottom:8}}>当前活动</h3>
        {[{name:'全场8折',desc:'全场商品享受8折优惠',time:'2026.05.25-06.05'},{name:'满200减30',desc:'订单满200元立减30元',time:'2026.06.01-06.18'}].map((a,i)=>(<div key={i} style={{padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}><div style={{fontSize:13,fontWeight:500}}>{a.name}</div><div style={{fontSize:11,color:'#999'}}>{a.desc}</div><div style={{fontSize:10,color:'#ccc'}}>{a.time}</div></div>))}
      </div>
    </div>
  );
}
