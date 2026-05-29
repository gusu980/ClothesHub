export interface UserProduct { id:number; name:string; coverImage:string; images:string[]; categoryId:number; categoryName:string; price:number; originalPrice:number; soldCount:number; tryonEnabled:0|1; description:string; skus:UserSKU[]; reviews:UserReview[]; }
export interface UserSKU { id:number; color:string; size:string; price:number; stock:number; }
export interface UserReview { id:number; userName:string; rating:number; content:string; images:string[]; createdAt:string; }
export interface CartItem { id:number; product:UserProduct; sku:UserSKU; quantity:number; selected:boolean; }
export interface Address { id:number; name:string; phone:string; province:string; city:string; district:string; detail:string; isDefault:boolean; }
export interface UserOrder { id:number; orderNo:string; status:string; totalAmount:number; finalAmount:number; freight:number; items:OrderItem[]; address:Address; createdAt:string; }
export interface OrderItem { productName:string; productImage:string; skuColor:string; skuSize:string; unitPrice:number; quantity:number; }
export interface Coupon { id:number; name:string; type:string; config:any; minAmount:number; status:string; }

let products: UserProduct[] = [
  { id:1,name:'碎花连衣裙',coverImage:'',images:[],categoryId:2,categoryName:'裙装',price:199,originalPrice:299,soldCount:358,tryonEnabled:1,description:'法式复古碎花连衣裙，轻盈飘逸，约会出游必备。高腰设计显腿长，碎花图案清新甜美。',skus:[{id:1,color:'红色',size:'S',price:199,stock:30},{id:2,color:'红色',size:'M',price:199,stock:45},{id:3,color:'蓝色',size:'M',price:199,stock:45}],reviews:[{id:1,userName:'爱美的小芳',rating:5,content:'裙子质量太好了！颜色很正，穿着很显气质',images:[],createdAt:'2026-05-20'},{id:2,userName:'时尚达人',rating:4,content:'还不错，尺码标准，就是物流稍微慢了点',images:[],createdAt:'2026-05-18'}] },
  { id:2,name:'卡通T恤',coverImage:'',images:[],categoryId:1,categoryName:'童装',price:89,originalPrice:129,soldCount:620,tryonEnabled:1,description:'纯棉卡通印花T恤，亲肤透气不刺激，A类面料安全放心。',skus:[{id:4,color:'白色',size:'100',price:89,stock:80},{id:5,color:'白色',size:'110',price:89,stock:70},{id:6,color:'粉色',size:'110',price:89,stock:50}],reviews:[{id:3,userName:'开心妈妈',rating:5,content:'宝宝穿上超可爱！面料很舒服，洗了不掉色',images:[],createdAt:'2026-05-15'}] },
  { id:3,name:'阔腿牛仔裤',coverImage:'',images:[],categoryId:3,categoryName:'裤装',price:259,originalPrice:359,soldCount:210,tryonEnabled:0,description:'高腰阔腿牛仔裤，显瘦百搭，修饰腿型。质感面料舒适不紧绷。',skus:[{id:7,color:'深蓝',size:'26',price:259,stock:40},{id:8,color:'浅蓝',size:'27',price:259,stock:45}],reviews:[] },
  { id:4,name:'婴儿连体衣',coverImage:'',images:[],categoryId:1,categoryName:'童装',price:69,originalPrice:99,soldCount:430,tryonEnabled:0,description:'A类纯棉婴儿连体衣，柔软舒适，适合0-2岁宝宝。无骨缝设计，呵护娇嫩肌肤。',skus:[{id:9,color:'米白',size:'66',price:69,stock:50},{id:10,color:'天蓝',size:'73',price:69,stock:100}],reviews:[] },
  { id:5,name:'小香风外套',coverImage:'',images:[],categoryId:4,categoryName:'外套',price:399,originalPrice:599,soldCount:85,tryonEnabled:1,description:'气质小香风短外套，通勤约会皆宜。经典编织纹理，高级感满满。',skus:[{id:11,color:'杏色',size:'M',price:399,stock:15},{id:12,color:'黑色',size:'L',price:399,stock:25}],reviews:[] },
  { id:6,name:'牛仔短裙',coverImage:'',images:[],categoryId:2,categoryName:'裙装',price:159,originalPrice:229,soldCount:175,tryonEnabled:1,description:'A字牛仔短裙，夏日必备单品。毛边设计时尚休闲，百搭不出错。',skus:[{id:13,color:'蓝色',size:'S',price:159,stock:35},{id:14,color:'蓝色',size:'M',price:159,stock:40}],reviews:[] },
  { id:7,name:'儿童运动套装',coverImage:'',images:[],categoryId:1,categoryName:'童装',price:129,originalPrice:189,soldCount:290,tryonEnabled:0,description:'速干运动面料，透气排汗。适合3-12岁运动小达人。',skus:[{id:15,color:'蓝色',size:'120',price:129,stock:55},{id:16,color:'粉色',size:'130',price:129,stock:45}],reviews:[] },
  { id:8,name:'真丝衬衫',coverImage:'',images:[],categoryId:5,categoryName:'上衣',price:329,originalPrice:499,soldCount:98,tryonEnabled:1,description:'100%桑蚕丝，丝滑亲肤。简约基础款，职场女性必备。',skus:[{id:17,color:'白色',size:'M',price:329,stock:20},{id:18,color:'香槟',size:'L',price:329,stock:15}],reviews:[] },
];

let cart: CartItem[] = [];
let addresses: Address[] = [
  { id:1,name:'张女士',phone:'138****1234',province:'北京市',city:'北京市',district:'朝阳区',detail:'某某路100号',isDefault:true },
  { id:2,name:'张女士',phone:'138****1234',province:'上海市',city:'上海市',district:'浦东新区',detail:'某某路200号',isDefault:false },
];
let orders: UserOrder[] = [];
let coupons: Coupon[] = [
  { id:1,name:'新人专享券',type:'full_reduce',config:{full:100,reduce:20},minAmount:100,status:'available' },
  { id:2,name:'满200减30',type:'full_reduce',config:{full:200,reduce:30},minAmount:200,status:'available' },
];

let tryonCredits = 3; // 新用户赠送3次
let favoriteIds: number[] = [1, 2];
let browseHistory: {productId:number;viewedAt:string}[] = [
  {productId:3,viewedAt:'2026-05-28 10:00'},{productId:1,viewedAt:'2026-05-28 09:30'},{productId:5,viewedAt:'2026-05-27 16:00'},
];

// API functions
export function getProducts(params?:{keyword?:string;categoryId?:number;page?:number;pageSize?:number}) {
  let list=[...products];const {keyword,categoryId,page=1,pageSize=10}=params||{};
  if(categoryId) list=list.filter(p=>p.categoryId===categoryId);
  if(keyword){const kw=keyword.toLowerCase();list=list.filter(p=>p.name.toLowerCase().includes(kw));}
  return {list:list.slice((page-1)*pageSize,page*pageSize),total:list.length};
}
export function getProduct(id:number) { return products.find(p=>p.id===id); }
export function getHomeData() {
  const banners=[{id:1,title:'618年中大促',type:'banner',linkValue:'1'},{id:2,title:'新品上市',type:'banner',linkValue:'2'}];
  const hotProducts=products.sort((a,b)=>b.soldCount-a.soldCount).slice(0,4);
  const newProducts=products.slice(-4);
  return {banners,hotProducts,newProducts,categories:[{id:1,name:'童装',icon:'👶'},{id:2,name:'裙装',icon:'👗'},{id:3,name:'裤装',icon:'👖'},{id:4,name:'外套',icon:'🧥'},{id:5,name:'上衣',icon:'👚'}]};
}

// Cart
export function getCart() { return cart; }
export function addToCart(productId:number,skuId:number,quantity:number=1) {
  const product=products.find(p=>p.id===productId);
  const sku=product?.skus.find(s=>s.id===skuId);
  if(!product||!sku) return false;
  const exist=cart.find(i=>i.sku.id===skuId);
  if(exist){exist.quantity+=quantity;}else{cart.push({id:Date.now(),product,sku,quantity,selected:true});}
  return true;
}
export function updateCartItem(id:number,quantity:number) {
  const item=cart.find(i=>i.id===id);if(item){item.quantity=quantity;if(quantity<=0)cart=cart.filter(i=>i.id!==id);}
}
export function toggleCartItem(id:number) {
  const item=cart.find(i=>i.id===id);if(item)item.selected=!item.selected;
}
export function getCartTotal() { return cart.filter(i=>i.selected).reduce((s,i)=>s+i.sku.price*i.quantity,0); }

// Address
export function getAddresses() { return addresses; }

// Orders
export function createOrder(addressId:number,couponId?:number) {
  const selectedItems=cart.filter(i=>i.selected);if(selectedItems.length===0) return null;
  const addr=addresses.find(a=>a.id===addressId);if(!addr) return null;
  const totalAmount=selectedItems.reduce((s,i)=>s+i.sku.price*i.quantity,0);
  let discount=0;if(couponId){const c=coupons.find(x=>x.id===couponId);if(c&&totalAmount>=c.minAmount)discount=c.config.reduce||0;}
  const order:UserOrder={
    id:orders.length+1,orderNo:'ORD'+Date.now(),status:'pending',totalAmount,finalAmount:totalAmount-discount,freight:0,
    items:selectedItems.map(i=>({productName:i.product.name,productImage:i.product.coverImage,skuColor:i.sku.color,skuSize:i.sku.size,unitPrice:i.sku.price,quantity:i.quantity})),
    address:addr,createdAt:new Date().toISOString()
  };
  orders.unshift(order);
  // Clear selected cart items
  cart=cart.filter(i=>!i.selected);
  // Deduct stock
  selectedItems.forEach(i=>{const sku=products.find(p=>p.id===i.product.id)?.skus.find(s=>s.id===i.sku.id);if(sku)sku.stock-=i.quantity;});
  return order;
}
export function getUserOrders() { return orders; }
export function payOrder(id:number) { const o=orders.find(x=>x.id===id);if(o){o.status='paid';return true;}return false; }
export function cancelOrder(id:number) { const o=orders.find(x=>x.id===id);if(o&&o.status==='pending'){o.status='closed';return true;}return false; }

// Tryon
export function getTryonCredits() { return tryonCredits; }
export function watchAdForCredit() { tryonCredits++;return tryonCredits; }
export function useTryonCredit() { if(tryonCredits<=0)return false;tryonCredits--;return true; }

// Favorites
export function getFavorites() { return products.filter(p=>favoriteIds.includes(p.id)); }
export function toggleFavorite(productId:number) {
  const idx=favoriteIds.indexOf(productId);
  if(idx>=0)favoriteIds.splice(idx,1);else favoriteIds.push(productId);
  return !favoriteIds.includes(productId);
}
export function isFavorite(productId:number) { return favoriteIds.includes(productId); }

// Browse history
export function getBrowseHistory() {
  return browseHistory.map(h=>({...h,product:products.find(p=>p.id===h.productId)})).filter(h=>h.product);
}

// Coupons
export function getUserCoupons() { return coupons; }

// Reviews
export function getProductReviews(productId:number) { return products.find(p=>p.id===productId)?.reviews||[]; }
export function addReview(productId:number,rating:number,content:string) {
  const p=products.find(x=>x.id===productId);if(!p)return false;
  p.reviews.unshift({id:p.reviews.length+1,userName:'我',rating,content,images:[],createdAt:new Date().toISOString().split('T')[0]});
  return true;
}

// User login (mock)
export function userLogin() {
  return {success:true,token:'user-token-'+Date.now(),user:{nickname:'张女士',avatar:'',phone:'138****1234'}};
}
