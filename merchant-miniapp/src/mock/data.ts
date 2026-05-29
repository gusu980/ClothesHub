export interface Product {
  id: number; name: string; coverImage: string; images: string[];
  categoryId: number; categoryName: string; price: number; originalPrice: number;
  costPrice: number; status: 0|1; tryonEnabled: 0|1; stock: number; soldCount: number;
  description: string; skus: SKU[]; createdAt: string;
}
export interface SKU { id: number; color: string; size: string; price: number; stock: number; skuCode: string; barcode: string; }
export interface Supplier { id: number; name: string; contactName: string; contactPhone: string; address: string; remark: string; status: number; }
export interface Category { id: number; parentId: number; name: string; target: string; sortOrder: number; }
export interface Order { id: number; orderNo: string; status: string; totalAmount: number; finalAmount: number; items: any[]; createdAt: string; userName: string; userPhone: string; address: string; }
export interface Ad { id: number; title: string; type: string; imageUrl: string; linkType: string; linkValue: string; position: string; startTime: string; endTime: string; status: number; }
export interface Activity { id: number; name: string; type: string; config: any; bannerImage: string; startTime: string; endTime: string; status: number; pushStatus: number; }
export interface NumberPlate { id: number; plateCode: string; productId: number; skuId: number; productName: string; skuColor: string; skuSize: string; status: 0|1|2|3; }
export interface PosCartItem { plate: NumberPlate; product: Product; sku: SKU; quantity: number; }
export interface PosOrder { id: number; orderNo: string; totalAmount: number; discountAmount: number; finalAmount: number; payMethod: string; payStatus: number; items: PosCartItem[]; createdAt: string; }
export interface Staff { id: number; name: string; phone: string; role: string; status: number; }
export interface InventoryLog { id: number; skuId: number; type: string; quantity: number; beforeQty: number; afterQty: number; remark: string; createdAt: string; }
export interface InventoryCheck { id: number; skuId: number; productName: string; color: string; size: string; sysStock: number; actualStock: number; diff: number; }

// Mock data
export const categories: Category[] = [
  { id:1, parentId:0, name:'童装', target:'kids', sortOrder:1 },
  { id:2, parentId:1, name:'0-2岁', target:'kids', sortOrder:1 },
  { id:3, parentId:1, name:'3-6岁', target:'kids', sortOrder:2 },
  { id:4, parentId:1, name:'7-12岁', target:'kids', sortOrder:3 },
  { id:5, parentId:0, name:'女装', target:'womens', sortOrder:2 },
  { id:6, parentId:5, name:'上衣', target:'womens', sortOrder:1 },
  { id:7, parentId:5, name:'裙装', target:'womens', sortOrder:2 },
  { id:8, parentId:5, name:'裤装', target:'womens', sortOrder:3 },
  { id:9, parentId:5, name:'外套', target:'womens', sortOrder:4 },
];

let products: Product[] = [
  { id:1, name:'碎花连衣裙', coverImage:'', images:[], categoryId:7, categoryName:'裙装', price:199, originalPrice:299, costPrice:85, status:1, tryonEnabled:1, stock:120, soldCount:358, description:'法式复古碎花连衣裙，轻盈飘逸', skus:[{id:1,color:'红色',size:'S',price:199,stock:30,skuCode:'D001-R-S',barcode:'6900000001'},{id:2,color:'红色',size:'M',price:199,stock:45,skuCode:'D001-R-M',barcode:'6900000002'},{id:3,color:'蓝色',size:'M',price:199,stock:45,skuCode:'D001-B-M',barcode:'6900000003'}], createdAt:'2026-05-01' },
  { id:2, name:'卡通T恤', coverImage:'', images:[], categoryId:3, categoryName:'3-6岁', price:89, originalPrice:129, costPrice:35, status:1, tryonEnabled:1, stock:200, soldCount:620, description:'纯棉卡通印花T恤，亲肤透气', skus:[{id:4,color:'白色',size:'100',price:89,stock:80,skuCode:'T002-W-100',barcode:'6900000004'},{id:5,color:'白色',size:'110',price:89,stock:70,skuCode:'T002-W-110',barcode:'6900000005'},{id:6,color:'粉色',size:'110',price:89,stock:50,skuCode:'T002-P-110',barcode:'6900000006'}], createdAt:'2026-05-03' },
  { id:3, name:'阔腿牛仔裤', coverImage:'', images:[], categoryId:8, categoryName:'裤装', price:259, originalPrice:359, costPrice:110, status:1, tryonEnabled:0, stock:85, soldCount:210, description:'高腰阔腿牛仔裤，显瘦百搭', skus:[{id:7,color:'深蓝',size:'26',price:259,stock:40,skuCode:'J003-DB-26',barcode:'6900000007'},{id:8,color:'浅蓝',size:'27',price:259,stock:45,skuCode:'J003-LB-27',barcode:'6900000008'}], createdAt:'2026-05-05' },
  { id:4, name:'婴儿连体衣', coverImage:'', images:[], categoryId:2, categoryName:'0-2岁', price:69, originalPrice:99, costPrice:28, status:1, tryonEnabled:0, stock:150, soldCount:430, description:'A类纯棉婴儿连体衣，柔软舒适', skus:[{id:9,color:'米白',size:'66',price:69,stock:50,skuCode:'B004-W-66',barcode:'6900000009'},{id:10,color:'天蓝',size:'73',price:69,stock:100,skuCode:'B004-B-73',barcode:'6900000010'}], createdAt:'2026-05-07' },
  { id:5, name:'小香风外套', coverImage:'', images:[], categoryId:9, categoryName:'外套', price:399, originalPrice:599, costPrice:180, status:0, tryonEnabled:1, stock:40, soldCount:85, description:'气质小香风短外套，通勤必备', skus:[{id:11,color:'杏色',size:'M',price:399,stock:15,skuCode:'C005-A-M',barcode:'6900000011'},{id:12,color:'黑色',size:'L',price:399,stock:25,skuCode:'C005-B-L',barcode:'6900000012'}], createdAt:'2026-05-10' },
];

let suppliers: Supplier[] = [
  { id:1, name:'广州服装批发市场A区', contactName:'陈老板', contactPhone:'13900001111', address:'广州市白云区xxx', remark:'主营童装', status:1 },
  { id:2, name:'深圳女装供应链', contactName:'李经理', contactPhone:'13900002222', address:'深圳市南山区xxx', remark:'女装全品类', status:1 },
];

let orders: Order[] = [
  { id:1, orderNo:'ORD20260515001', status:'paid', totalAmount:199, finalAmount:189, items:[{productName:'碎花连衣裙',skuColor:'红色',skuSize:'M',unitPrice:199,quantity:1}], createdAt:'2026-05-15 14:30', userName:'张女士', userPhone:'138****1234', address:'北京市朝阳区xxx' },
  { id:2, orderNo:'ORD20260520001', status:'shipped', totalAmount:178, finalAmount:168, items:[{productName:'卡通T恤',skuColor:'白色',skuSize:'110',unitPrice:89,quantity:2}], createdAt:'2026-05-20 10:00', userName:'王妈妈', userPhone:'138****5678', address:'上海市浦东新区xxx' },
  { id:3, orderNo:'ORD20260525001', status:'pending', totalAmount:259, finalAmount:249, items:[{productName:'阔腿牛仔裤',skuColor:'深蓝',skuSize:'26',unitPrice:259,quantity:1}], createdAt:'2026-05-25 16:20', userName:'李小姐', userPhone:'138****9012', address:'广州市天河区xxx' },
];

let ads: Ad[] = [
  { id:1, title:'618年中大促', type:'banner', imageUrl:'', linkType:'activity', linkValue:'1', position:'home_top', startTime:'2026-06-01', endTime:'2026-06-18', status:1 },
  { id:2, title:'新用户专享', type:'popup', imageUrl:'', linkType:'product', linkValue:'1', position:'home_mid', startTime:'2026-05-20', endTime:'2026-06-20', status:1 },
  { id:3, title:'夏季新品上市', type:'category_banner', imageUrl:'', linkType:'url', linkValue:'', position:'category', startTime:'2026-06-15', endTime:'2026-07-15', status:0 },
];

let activities: Activity[] = [
  { id:1, name:'满200减30', type:'full_reduce', config:{full:200,reduce:30}, bannerImage:'', startTime:'2026-06-01', endTime:'2026-06-18', status:1, pushStatus:0 },
  { id:2, name:'全场8折', type:'discount', config:{discount:0.8}, bannerImage:'', startTime:'2026-05-25', endTime:'2026-06-05', status:1, pushStatus:1 },
];

let numberPlates: NumberPlate[] = [
  { id:1, plateCode:'T001:1:1:001', productId:1, skuId:1, productName:'碎花连衣裙', skuColor:'红色', skuSize:'S', status:0 },
  { id:2, plateCode:'T001:1:2:001', productId:1, skuId:2, productName:'碎花连衣裙', skuColor:'红色', skuSize:'M', status:0 },
  { id:3, plateCode:'T001:2:4:001', productId:2, skuId:4, productName:'卡通T恤', skuColor:'白色', skuSize:'100', status:0 },
  { id:4, plateCode:'T001:2:5:001', productId:2, skuId:5, productName:'卡通T恤', skuColor:'白色', skuSize:'110', status:1 },
  { id:5, plateCode:'T001:3:7:001', productId:3, skuId:7, productName:'阔腿牛仔裤', skuColor:'深蓝', skuSize:'26', status:0 },
];

let posOrders: PosOrder[] = [];

let staffList: Staff[] = [
  { id:1, name:'店长张伟', phone:'13800001111', role:'owner', status:1 },
  { id:2, name:'店员小李', phone:'13800002222', role:'staff', status:1 },
  { id:3, name:'收银员小王', phone:'13800003333', role:'cashier', status:1 },
];

let inventoryLogs: InventoryLog[] = [
  { id:1, skuId:1, type:'purchase', quantity:50, beforeQty:0, afterQty:50, remark:'首批入库', createdAt:'2026-05-01 10:00' },
  { id:2, skuId:2, type:'purchase', quantity:60, beforeQty:0, afterQty:60, remark:'首批入库', createdAt:'2026-05-01 10:00' },
  { id:3, skuId:1, type:'user_order', quantity:-2, beforeQty:50, afterQty:48, remark:'线上订单ORD20260515001', createdAt:'2026-05-15 14:30' },
  { id:4, skuId:4, type:'pos_order', quantity:-1, beforeQty:80, afterQty:79, remark:'POS收银', createdAt:'2026-05-20 11:00' },
];

// POS cart (in-memory)
let posCart: PosCartItem[] = [];

// ---- API functions ----

// Products
export function getProducts(params?:{keyword?:string;status?:number|'';categoryId?:number;page?:number;pageSize?:number}) {
  let list = [...products];
  const { keyword, status, categoryId, page=1, pageSize=10 } = params||{};
  if (status!==undefined && status!=='') list = list.filter(p=>p.status===status);
  if (categoryId) list = list.filter(p=>p.categoryId===categoryId);
  if (keyword) { const kw=keyword.toLowerCase(); list=list.filter(p=>p.name.toLowerCase().includes(kw)||p.skus.some(s=>s.skuCode.toLowerCase().includes(kw))); }
  const total=list.length;
  return { list:list.slice((page-1)*pageSize, page*pageSize), total, page, pageSize };
}
export function getProduct(id:number) { return products.find(p=>p.id===id); }
export function updateProductStatus(id:number,status:0|1) { const p=products.find(x=>x.id===id); if(p){p.status=status;return true;} return false; }

// Suppliers
export function getSuppliers() { return suppliers; }

// Categories (flat for simplicity)
export function getCategories() { return categories; }

// Orders
export function getOrders(params?:{status?:string;page?:number;pageSize?:number}) {
  let list=[...orders]; const {status,page=1,pageSize=10}=params||{};
  if(status) list=list.filter(o=>o.status===status);
  return {list:list.slice((page-1)*pageSize,page*pageSize),total:list.length};
}
export function shipOrder(id:number,_expressNo:string) { const o=orders.find(x=>x.id===id); if(o){o.status='shipped';return true;} return false; }

// Ads
export function getAds() { return ads; }
export function updateAdStatus(id:number,status:number) { const a=ads.find(x=>x.id===id); if(a){a.status=status;return true;} return false; }

// Activities
export function getActivities() { return activities; }
export function pushActivity(id:number) { const a=activities.find(x=>x.id===id); if(a){a.pushStatus=1;return true;} return false; }

// Number plates
export function getNumberPlates() { return numberPlates; }
export function scanPlate(code:string):NumberPlate|undefined { return numberPlates.find(p=>p.plateCode===code); }

// POS Cart
export function getPosCart() { return posCart; }
export function addToPosCart(plate:NumberPlate) {
  const product = products.find(p=>p.id===plate.productId);
  const sku = product?.skus.find(s=>s.id===plate.skuId);
  if(!product||!sku) return false;
  const exist = posCart.find(i=>i.plate.id===plate.id);
  if(exist) { exist.quantity++; } else { posCart.push({plate,product,sku,quantity:1}); }
  return true;
}
export function removeFromPosCart(plateId:number) { posCart=posCart.filter(i=>i.plate.id!==plateId); }
export function clearPosCart() { posCart=[]; }
export function checkoutPos(payMethod:string,discountAmount:number=0) {
  if(posCart.length===0) return null;
  const totalAmount=posCart.reduce((s,i)=>s+i.sku.price*i.quantity,0);
  const order:PosOrder={
    id:posOrders.length+1,
    orderNo:'POS'+Date.now(),
    totalAmount,
    discountAmount,
    finalAmount:totalAmount-discountAmount,
    payMethod,
    payStatus:1,
    items:[...posCart],
    createdAt:new Date().toISOString()
  };
  posOrders.push(order);
  // Update number plate status
  posCart.forEach(i=>{
    const p=numberPlates.find(n=>n.id===i.plate.id);
    if(p) p.status=1;
    // Deduct inventory
    const sku = products.find(pr=>pr.id===i.plate.productId)?.skus.find(s=>s.id===i.plate.skuId);
    if(sku) sku.stock-=i.quantity;
  });
  posCart=[];
  return order;
}

// POS Orders
export function getPosOrders() { return posOrders; }
export function refundPosOrder(id:number) {
  const o=posOrders.find(x=>x.id===id);
  if(!o) return false;
  o.payStatus=2;
  o.items.forEach(i=>{
    const p=numberPlates.find(n=>n.id===i.plate.id);
    if(p) p.status=2;
    const sku=products.find(pr=>pr.id===i.plate.productId)?.skus.find(s=>s.id===i.plate.skuId);
    if(sku) sku.stock+=i.quantity;
  });
  return true;
}

// Staff
export function getStaff() { return staffList; }

// Inventory logs
export function getInventoryLogs(params?:{page?:number;pageSize?:number}) {
  const {page=1,pageSize=20}=params||{};
  return {list:inventoryLogs.slice((page-1)*pageSize,page*pageSize),total:inventoryLogs.length};
}
export function addInventory(type:string,skuId:number,quantity:number,remark:string) {
  const product = products.find(p=>p.skus.some(s=>s.id===skuId));
  const sku = product?.skus.find(s=>s.id===skuId);
  if(!sku) return false;
  const beforeQty=sku.stock;
  sku.stock+=quantity;
  inventoryLogs.unshift({id:inventoryLogs.length+1,skuId,type,quantity,beforeQty,afterQty:sku.stock,remark,createdAt:new Date().toISOString()});
  return true;
}

// Inventory check
export function getInventoryCheckData():InventoryCheck[] {
  let idx=0;
  return products.flatMap(p=>p.skus.map(s=>({
    id:++idx,skuId:s.id,productName:p.name,color:s.color,size:s.size,
    sysStock:s.stock,actualStock:Math.max(0,s.stock+Math.floor(Math.random()*7-3)),
    diff:0
  }))).map(c=>({...c,diff:c.actualStock-c.sysStock}));
}

// Dashboard
export function getDashboardData() {
  const totalProducts=products.length;
  const activeProducts=products.filter(p=>p.status===1).length;
  const todayOrders=orders.length;
  const totalRevenue=orders.filter(o=>o.status!=='pending').reduce((s,o)=>s+o.finalAmount,0)+posOrders.filter(o=>o.payStatus===1).reduce((s,o)=>s+o.finalAmount,0);
  const lowStock=products.filter(p=>p.stock<20).length;
  const pendingAudit=0;
  return {totalProducts,activeProducts,todayOrders,totalRevenue,lowStock,pendingAudit};
}

// Login
export function merchantLogin(username:string,password:string) {
  if(username==='owner'&&password==='123456') {
    return {success:true,token:'merchant-token-'+Date.now(),user:{name:'店长张伟',role:'owner',tenantId:'T001',tenantName:'花花童装旗舰店'}};
  }
  throw new Error('账号或密码错误');
}
