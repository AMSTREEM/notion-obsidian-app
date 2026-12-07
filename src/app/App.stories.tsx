import type { Meta, StoryObj } from '@storybook/react-vite'
import App from './App'

const meta:Meta<typeof App>={title:'FORMA/Shell/Workspace navigation',component:App,parameters:{layout:'fullscreen'},args:{
 accountEmail:'demo@forma.app',syncState:'saved',hasConflict:false,
 onReloadCloud:()=>{},onDownloadLocalCopy:()=>{},onSignOut:()=>{},
}}
export default meta
type Story=StoryObj<typeof App>
export const DrawerNavigation:Story={}
