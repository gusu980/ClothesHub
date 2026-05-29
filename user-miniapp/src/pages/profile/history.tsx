import { useNavigate } from 'react-router-dom';
import { getBrowseHistory } from '../../mock/data';

export default function HistoryPage() {
  const navigate = useNavigate();
  const history = getBrowseHistory();
  return (
    <div>
      <div className="page-header"><button className="btn btn-outline btn-small" onClick={()=>navigate('/profile')}>← 返回</button><h2 style={{marginTop:8}}>浏览足迹</h2></div>
      {history.map((h,i)=>(<div key={i} className="card flex-row" onClick={()=>navigate(`/products/${h.productId}`)}>
        <div style={{width:70,height:70,background:'#f0f0f0',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:28}}>👗</div>
        <div style={{flex:1}}><div style={{fontSize:13}}>{h.product?.name}</div><div style={{fontSize:11,color:'#999'}}>{h.viewedAt}</div></div>
        <span style={{color:'#ccc'}}>›</span>
      </div>))}
    </div>
  );
}
