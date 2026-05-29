import { useNavigate } from 'react-router-dom';
import { useMerchantStore } from '../../store/merchantStore';

const subMenus = [
  {label:'商品管理',icon:'📦',path:'/products'},
  {label:'库存管理',icon:'📋',path:'/inventory'},
  {label:'订单管理',icon:'📝',path:'/orders'},
  {label:'扫码收银',icon:'💳',path:'/pos'},
  {label:'供应商管理',icon:'🏭',path:'/suppliers'},
  {label:'广告位管理',icon:'📢',path:'/ads'},
  {label:'活动推送',icon:'🎉',path:'/activities'},
  {label:'员工管理',icon:'👥',path:'/staff'},
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useMerchantStore();

  return (
    <div>
      <div className="page-header"><h2>我的</h2></div>
      <div className="card" style={{textAlign:'center',padding:20}}>
        <div style={{width:60,height:60,borderRadius:'50%',background:'#667eea',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,margin:'0 auto 8px'}}>👤</div>
        <div style={{fontSize:16,fontWeight:600}}>{user?.name}</div>
        <div style={{fontSize:12,color:'#999'}}>{user?.tenantName} · {user?.role==='owner'?'店长':user?.role}</div>
      </div>

      <div className="card"><div className="card-header"><h3>功能菜单</h3></div>
        {subMenus.map(m=>(
          <div key={m.path} className="flex-between" style={{padding:'12px 0',borderBottom:'1px solid #f5f5f5',cursor:'pointer'}} onClick={()=>navigate(m.path)}>
            <div className="flex-row"><span style={{fontSize:20}}>{m.icon}</span><span style={{fontSize:14}}>{m.label}</span></div>
            <span style={{color:'#ccc'}}>›</span>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex-between" style={{padding:'8px 0',cursor:'pointer'}}>
          <span style={{fontSize:14}}>店铺信息</span><span style={{fontSize:12,color:'#999'}}>{user?.tenantName}</span>
        </div>
        <div className="flex-between" style={{padding:'8px 0',cursor:'pointer'}}>
          <span style={{fontSize:14}}>收款账号设置</span><span style={{color:'#ccc'}}>›</span>
        </div>
        <div className="flex-between" style={{padding:'8px 0',cursor:'pointer'}}>
          <span style={{fontSize:14}}>号码牌打印设置</span><span style={{color:'#ccc'}}>›</span>
        </div>
      </div>

      <button className="btn btn-danger" style={{width:'100%',marginTop:12}} onClick={()=>{logout();window.location.reload();}}>退出登录</button>
      <p style={{textAlign:'center',fontSize:10,color:'#ccc',marginTop:16}}>ClothesHub 商家端 v1.0</p>
    </div>
  );
}
