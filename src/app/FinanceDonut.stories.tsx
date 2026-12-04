import type { Meta, StoryObj } from '@storybook/react-vite'
import FinanceDonut from './FinanceDonut'

const meta:Meta<typeof FinanceDonut>={title:'FORMA/Components/Finance donut',component:FinanceDonut,parameters:{layout:'fullscreen'},args:{data:[{category:'Housing',total:520000},{category:'Food',total:185000},{category:'Transport',total:85000},{category:'Education',total:120000},{category:'Other',total:45000}],total:955000,label:'Recorded spend',formatMoney:value=>'₦'+value.toLocaleString()}}
export default meta
type Story=StoryObj<typeof FinanceDonut>
export const ExpenseBreakdown:Story={}
