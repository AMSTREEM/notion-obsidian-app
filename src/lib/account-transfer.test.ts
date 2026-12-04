import { describe, expect, it } from 'vitest'
import { linkedAccountEntryIdsForRemoval, type TransferLinkedEntry } from './account-transfer'

const rows:TransferLinkedEntry[]=[
 {id:'source-out-1',accountId:'checking',kind:'Transfer out' as never},
 {id:'dest-in-1',accountId:'savings',transferId:'source-out-1'},
 {id:'source-out-2',accountId:'checking',kind:'Transfer out' as never},
 {id:'dest-in-2',accountId:'wallet',transferId:'source-out-2'},
 {id:'food-expense',accountId:'checking'},
 {id:'unrelated-income',accountId:'other'}
]

describe('linkedAccountEntryIdsForRemoval',()=>{
 it('removes both transfer sides when the source account is deleted',()=>{
  expect([...linkedAccountEntryIdsForRemoval(rows,'checking')].sort()).toEqual(['dest-in-1','dest-in-2','food-expense','source-out-1','source-out-2'])
 })
 it('removes both transfer sides when only the destination account is deleted',()=>{
  expect([...linkedAccountEntryIdsForRemoval(rows,'savings')].sort()).toEqual(['dest-in-1','source-out-1'])
 })
 it('keeps unrelated ledger rows and other accounts untouched',()=>{
  expect([...linkedAccountEntryIdsForRemoval(rows,'wallet')].sort()).toEqual(['dest-in-2','source-out-2'])
  expect([...linkedAccountEntryIdsForRemoval(rows,'missing')]).toEqual([])
 })
})
