import { useState, useEffect } from 'react'
import { View, Text, Button } from '@tarojs/components'
import { useNavigate } from 'react-router-dom'
import { useMerchantStore } from '../../store/merchantStore'

const subMenus = [
  {label:'商品管理',icon:'📦',path:'/products'},
  {label:'库存管理',icon:'📋',path:'/inventory'},
  {label:'订单管理',icon:'📝',path:'/orders'},
  {label:'扫码收银',icon:'💳',path:'/pos'},
  {label:'供应商管理',icon:'🏭',path:'/suppliers'},
  {label:'广告位管理',icon:'📢',path:'/ads'},
  {label:'活动推送',icon:'🎉',path:'/activities'},
  {label:'员工管理',icon:'👥',path:'/staff'},
]

export default function SettingsPage() {
  const navigate = useNavigate()
  const { user, logout } = useMerchantStore()

  return (
    <View>
      <View className="page-header">
        <Text style={{ fontSize: 18, color: '#333', marginBottom: 2, fontWeight: 'bold' }}>我的</Text>
      </View>
      <View className="card" style={{textAlign:'center',padding:20}}>
        <View style={{width:60,height:60,borderRadius:'50%',background:'#667eea',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,margin:'0 auto 8px'}}>👤</View>
        <Text style={{fontSize:16,fontWeight:'600'}}>{user?.name}</Text>
        <Text style={{fontSize:12,color:'#999'}}>{user?.tenantName} · {user?.role==='owner'?'店长':user?.role}</Text>
      </View>

      <View className="card">
        <View className="card-header">
          <Text style={{ fontSize: 15, color: '#333', fontWeight: 'bold' }}>功能菜单</Text>
        </View>
        {subMenus.map(m=>(
          <View key={m.path} className="flex-between" style={{padding:'12px 0',borderBottom:'1px solid #f5f5f5',cursor:'pointer'}} onClick={()=>navigate(m.path)}>
            <View className="flex-row">
              <Text style={{fontSize:20}}>{m.icon}</Text>
              <Text style={{fontSize:14}}>{m.label}</Text>
            </View>
            <Text style={{color:'#ccc'}}>›</Text>
          </View>
        ))}
      </View>

      <View className="card">
        <View className="flex-between" style={{padding:'8px 0',cursor:'pointer'}}>
          <Text style={{fontSize:14}}>店铺信息</Text>
          <Text style={{fontSize:12,color:'#999'}}>{user?.tenantName}</Text>
        </View>
        <View className="flex-between" style={{padding:'8px 0',cursor:'pointer'}}>
          <Text style={{fontSize:14}}>收款账号设置</Text>
          <Text style={{color:'#ccc'}}>›</Text>
        </View>
        <View className="flex-between" style={{padding:'8px 0',cursor:'pointer'}}>
          <Text style={{fontSize:14}}>号码牌打印设置</Text>
          <Text style={{color:'#ccc'}}>›</Text>
        </View>
      </View>

      <Button className="btn btn-danger" style={{width:'100%',marginTop:12}} onClick={()=>{logout();window.location.reload()}}>退出登录</Button>
      <Text style={{textAlign:'center',fontSize:10,color:'#ccc',marginTop:16}}>ClothesHub 商家端 v1.0</Text>
    </View>
  )
}
