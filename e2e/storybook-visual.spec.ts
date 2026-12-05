import { expect, test } from '@playwright/test'

const openStory=async(page:any,id:string,theme='dark-knight')=>{
 await page.goto('/iframe.html?id='+id+'&viewMode=story&globals=theme:'+theme)
}
const noHorizontalOverflow=async(page:any)=>{
 const diagnostics=await page.evaluate(()=>{
  const viewport=window.innerWidth
  const offenders=Array.from(document.querySelectorAll('body *')).map((element:any)=>{
   const rect=element.getBoundingClientRect()
   const style=getComputedStyle(element)
   return {tag:element.tagName,cls:typeof element.className==='string'?element.className:'',right:Math.round(rect.right),left:Math.round(rect.left),width:Math.round(rect.width),overflowX:style.overflowX}
  }).filter((item:any)=>item.right>viewport+1||item.left< -1).sort((a:any,b:any)=>b.right-a.right).slice(0,12)
  return {viewport,documentWidth:document.documentElement.scrollWidth,offenders}
 })
 expect(diagnostics.documentWidth>diagnostics.viewport,JSON.stringify(diagnostics,null,2)).toBe(false)
}
const expectWorkspaceWidth=async(page:any,minimum:number)=>{
 const width=await page.locator('.forma-v3').evaluate((element:any)=>element.getBoundingClientRect().width)
 expect(width).toBeGreaterThan(minimum)
}
const settleWorkspaceForScreenshot=async(page:any)=>{
 await page.evaluate(async()=>{
  await document.fonts.ready
  const maxY=document.documentElement.scrollHeight
  const step=Math.max(320,window.innerHeight*.7)
  for(let y=0;y<maxY;y+=step){
   window.scrollTo(0,y)
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  }
  window.scrollTo(0,0)
  await new Promise(resolve=>setTimeout(resolve,850))
  const finiteAnimations=document.getAnimations().filter(animation=>{
   const timing=animation.effect?.getComputedTiming()
   return Boolean(timing)&&timing!.iterations!==Infinity
  })
  await Promise.all(finiteAnimations.map(animation=>animation.finished.catch(()=>undefined)))
 })
}
test('Home dashboard renders across all nine material themes',async({page},testInfo)=>{
 const themes=['dark-knight','onyx','burgundy','amethyst','black-burgundy','black-cyan','porcelain','sandstone','slate']
 for(const theme of themes){
  await openStory(page,'forma-workspaces-home-dashboard--daily-desk',theme)
  await page.locator('.forma-home-desk').waitFor()
  await expectWorkspaceWidth(page,1200)
  await noHorizontalOverflow(page)
  await settleWorkspaceForScreenshot(page)
  await page.screenshot({path:testInfo.outputPath('home-'+theme+'-desktop.png'),fullPage:true})
 }
 await page.setViewportSize({width:390,height:844})
 await openStory(page,'forma-workspaces-home-dashboard--daily-desk','sandstone')
 await page.locator('.forma-home-desk').waitFor()
 await expectWorkspaceWidth(page,350)
 await noHorizontalOverflow(page)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('home-sandstone-mobile.png'),fullPage:true})
})
test('Second Brain overview and knowledge graph render',async({page},testInfo)=>{
 await openStory(page,'forma-workspaces-second-brain--overview')
 await page.locator('.sb-overview').waitFor()
 await expectWorkspaceWidth(page,1200)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('second-brain-overview.png'),fullPage:true})
 await page.setViewportSize({width:390,height:844})
 await openStory(page,'forma-workspaces-second-brain--overview','sandstone')
 await page.locator('.sb-overview').waitFor()
 await expectWorkspaceWidth(page,350)
 await noHorizontalOverflow(page)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('second-brain-mobile.png'),fullPage:true})
 await page.setViewportSize({width:1440,height:1000})
 await openStory(page,'forma-workspaces-second-brain--knowledge-graph','amethyst')
 await page.locator('.sb-graph-canvas').waitFor()
 await expectWorkspaceWidth(page,1200)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('second-brain-graph.png'),fullPage:true})
})
test('Project board and finance chart stay usable on mobile',async({page},testInfo)=>{
 await openStory(page,'forma-workspaces-project-board--four-stages')
 await page.locator('.ref-work-board').waitFor()
 await expectWorkspaceWidth(page,1200)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('project-board-desktop.png'),fullPage:true})
 await page.setViewportSize({width:390,height:844})
 await expectWorkspaceWidth(page,350)
 await noHorizontalOverflow(page)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('project-board-mobile.png'),fullPage:true})
 await openStory(page,'forma-components-finance-donut--expense-breakdown','slate')
 await page.locator('.finance-donut').waitFor()
 await expectWorkspaceWidth(page,350)
 await noHorizontalOverflow(page)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('finance-donut-mobile.png'),fullPage:true})
})

test('Project detail remains readable in dark and light themes on desktop and mobile',async({page},testInfo)=>{
 await openStory(page,'forma-workspaces-project-detail--active-project','dark-knight')
 await page.locator('.forma-project-space').waitFor()
 await expectWorkspaceWidth(page,1200)
 await noHorizontalOverflow(page)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('project-detail-dark-desktop.png'),fullPage:true})
 await openStory(page,'forma-workspaces-project-detail--active-project','sandstone')
 await page.locator('.forma-project-space').waitFor()
 await expectWorkspaceWidth(page,1200)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('project-detail-sandstone-desktop.png'),fullPage:true})
 await page.setViewportSize({width:390,height:844})
 await openStory(page,'forma-workspaces-project-detail--active-project','sandstone')
 await page.locator('.forma-project-space').waitFor()
 await expectWorkspaceWidth(page,350)
 await noHorizontalOverflow(page)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('project-detail-sandstone-mobile.png'),fullPage:true})
})

test('Primary navigation stays out of the canvas until requested',async({page},testInfo)=>{
 await openStory(page,'forma-shell-workspace-navigation--drawer-navigation','dark-knight')
 const sidebar=page.locator('.v3-sidebar')
 await expect(sidebar).toBeHidden()
 await page.getByRole('button',{name:'Open navigation'}).click()
 await expect(sidebar).toBeVisible()
 await page.getByRole('button',{name:'Plan',exact:true}).click()
 await expect(sidebar).toBeHidden()
 await page.screenshot({path:testInfo.outputPath('workspace-shell-full-canvas.png'),fullPage:true})
 await page.setViewportSize({width:390,height:844})
 await openStory(page,'forma-shell-workspace-navigation--drawer-navigation','sandstone')
 await expect(sidebar).toBeHidden()
 await page.getByRole('button',{name:'Open navigation'}).click()
 await expect(sidebar).toBeVisible()
 await page.locator('.v3-sidebar-backdrop').click({position:{x:380,y:420},force:true})
 await expect(sidebar).toBeHidden()
 await noHorizontalOverflow(page)
})


test('Character, Intellect and Wealth use clear workspace-level sections',async({page})=>{
 await openStory(page,'forma-shell-workspace-navigation--drawer-navigation','sandstone')
 const openNavigation=()=>page.getByRole('button',{name:'Open navigation'})
 await openNavigation().click()
 await page.getByRole('button',{name:'Character',exact:true}).click()
 await expect(page.locator('.ref-life-workspace-tabs')).toBeVisible()
 await page.getByRole('button',{name:'Personal systems'}).click()
 await expect(page.locator('.reference-systems .rs-tabs')).toBeVisible()
 await expect(page.locator('.reference-systems .rs-tabs').getByRole('button',{name:'Finance'})).toHaveCount(0)

 await openNavigation().click()
 await page.getByRole('button',{name:'Wealth',exact:true}).click()
 await expect(page.locator('.ref-finance-workspace-tabs')).toBeVisible()
 await page.locator('.ref-finance-workspace-tabs').getByRole('button',{name:'Accounts & obligations',exact:true}).click()
 await expect(page.locator('.rs-finance-embed .rs-section h3')).toHaveText('Accounts & obligations')
 await expect(page.locator('.rs-finance-embed .rs-tabs')).toHaveCount(0)

 await openNavigation().click()
 await page.getByRole('button',{name:'Agency',exact:true}).click()
 await expect(page.locator('.ref-workroom')).toBeVisible()
 await expect(page.locator('.ref-work-banner')).toBeVisible()
 await expect(page.locator('.agency-skills')).toBeVisible()

 await openNavigation().click()
 await page.getByRole('button',{name:'Intellect',exact:true}).click()
 await expect(page.locator('.ref-learn-workspace-tabs')).toBeVisible()
 await page.getByRole('button',{name:'Courses',exact:true}).click()
 await expect(page.locator('.student-semester')).toBeVisible()
 await expect(page.locator('.student-study-planning')).toBeHidden()
 await page.getByRole('button',{name:'Study',exact:true}).click()
 await expect(page.locator('.student-study-planning')).toBeVisible()
 await expect(page.locator('.student-gradebook')).toBeHidden()
 await page.getByRole('button',{name:'Assessments',exact:true}).click()
 await expect(page.locator('.student-gradebook')).toBeVisible()
 await expect(page.locator('.student-semester')).toBeHidden()
})


test('Review separates signals, trends and reflection',async({page})=>{
 await openStory(page,'forma-shell-workspace-navigation--drawer-navigation','sandstone')
 await page.getByRole('button',{name:'Open navigation'}).click()
 await page.getByRole('button',{name:'Review',exact:true}).click()
 await expect(page.locator('.ref-review-workspace-tabs')).toBeVisible()
 await expect(page.locator('.review-intelligence')).toBeVisible()
 await expect(page.locator('.insight-heatmap')).toBeHidden()
 await page.getByRole('button',{name:'Patterns & trends',exact:true}).click()
 await expect(page.locator('.insight-heatmap')).toBeVisible()
 await expect(page.locator('.review-intelligence')).toBeHidden()
 await page.getByRole('button',{name:'Review & reflection',exact:true}).click()
 await expect(page.locator('.review-reflection-panel')).toBeVisible()
 await expect(page.locator('.review-studio')).toBeVisible()
 await expect(page.locator('.insight-heatmap')).toBeHidden()
})

test('Deen and Physique workspaces render their new ledgers on desktop and mobile',async({page},testInfo)=>{
 await openStory(page,'forma-shell-workspace-navigation--drawer-navigation','dark-knight')
 const openNavigation=()=>page.getByRole('button',{name:'Open navigation'})
 await openNavigation().click()
 await page.getByRole('button',{name:'Deen',exact:true}).click()
 await expect(page.locator('.deen-hifz-ledger')).toBeVisible()
 await expect(page.locator('.deen-hifz-columns')).toBeVisible()
 await noHorizontalOverflow(page)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('deen-ledger-desktop.png'),fullPage:true})

 await openNavigation().click()
 await page.getByRole('button',{name:'Physique',exact:true}).click()
 await expect(page.locator('.physique-overview')).toBeVisible()
 await expect(page.locator('.physique-records')).toBeVisible()
 await expect(page.locator('.physique-recovery')).toBeVisible()
 await noHorizontalOverflow(page)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('physique-ledger-desktop.png'),fullPage:true})

 await page.setViewportSize({width:390,height:844})
 await openStory(page,'forma-shell-workspace-navigation--drawer-navigation','sandstone')
 await openNavigation().click()
 await page.getByRole('button',{name:'Deen',exact:true}).click()
 await expect(page.locator('.deen-hifz-ledger')).toBeVisible()
 await noHorizontalOverflow(page)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('deen-ledger-mobile.png'),fullPage:true})

 await openNavigation().click()
 await page.getByRole('button',{name:'Physique',exact:true}).click()
 await expect(page.locator('.physique-overview')).toBeVisible()
 await expect(page.locator('.physique-records')).toBeVisible()
 await noHorizontalOverflow(page)
 await settleWorkspaceForScreenshot(page)
 await page.screenshot({path:testInfo.outputPath('physique-ledger-mobile.png'),fullPage:true})
})
