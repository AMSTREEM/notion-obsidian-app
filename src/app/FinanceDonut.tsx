import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

type Category={category:string;total:number}
type Props={data:Category[];total:number;label:string;formatMoney:(amount:number)=>string}
const palette=['#788b6c','#c18a65','#8c9b9a','#b5a477','#8d806f','#a9a99b']
export default function FinanceDonut({data,total,label,formatMoney}:Props){
 return <div className="finance-category-layout"><div className="finance-donut" role="img" aria-label={label+' '+formatMoney(total)}><div className="finance-donut-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="total" nameKey="category" innerRadius="63%" outerRadius="86%" paddingAngle={2} stroke="none">{data.map((item,i)=><Cell key={item.category} fill={palette[i%palette.length]}/>)}</Pie><Tooltip formatter={value=>formatMoney(Number(value))} contentStyle={{background:'var(--theme-surface)',borderColor:'var(--theme-line)',borderRadius:7,color:'var(--theme-ink)',fontSize:11}} labelStyle={{color:'var(--theme-ink)'}}/></PieChart></ResponsiveContainer></div><div className="finance-donut-center"><b>{formatMoney(total)}</b><small>{label.toUpperCase()}</small></div></div><div className="finance-category-list">{data.slice(0,6).map((item,i)=><div key={item.category}><span><i style={{background:palette[i%palette.length]}}/>{item.category}</span><b>{formatMoney(item.total)}</b><small>{total?Math.round(item.total/total*100):0}%</small></div>)}</div></div>
}
