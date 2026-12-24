import assert from 'node:assert/strict'
import {calculateBreakEvenInsight,calculatePurchasePayback} from '../calc/decisionInsights.js'
import {projectCosts,splitTrip,usableRange} from '../calc/resultScenarios.js'
import {confirmCalculation} from '../calc/usage-count.js'
const limit=calculateBreakEvenInsight({gasPricePerLiter:6,gasKmPerLiter:12,evKwhPer100Km:20,currentKwhPrice:2})
assert.equal(limit.breakEvenKwhPrice,2.5)
assert(Math.abs(limit.headroomPercent-20)<1e-8)
assert.equal(calculatePurchasePayback({priceDifference:12000,monthlySavings:500}).paybackYears,2)
assert.equal(calculatePurchasePayback({priceDifference:12000,monthlySavings:-10}).isViable,false)
assert.equal(usableRange(400,80,10),280)
assert.equal(usableRange(400,20,20),null)
assert.deepEqual(splitTrip(10,3,'BRL'),[{count:2,amount:3.33},{count:1,amount:3.34}])
assert.deepEqual(splitTrip(100,3,'JPY'),[{count:2,amount:33},{count:1,amount:34}])
const costs={annualKm:3650,annualGasCost:2000,annualElectricCost:750,monthlyKm:300,monthlyElectricCost:60,monthlyGasCost:160}
for(const [period,multiple] of [['year',1],['twoYears',2],['fiveYears',5]]){
 assert.equal(projectCosts(costs,period).savings,1250*multiple)
 assert.equal(projectCosts(costs,period).distance,3650*multiple)
}
assert.equal(projectCosts(costs,'month').savings,100)
for(const [status,ack,expected] of [[201,'1',true],[201,null,false],[500,'1',false]]){
 const ok=await confirmCalculation('byd-dolphin','monthly',async()=>({status,headers:{get:()=>ack}}))
 assert.equal(ok,expected)
}
console.log('Scenarios and confirmation OK')
import {readFileSync} from 'node:fs'
import {locales} from '../calc/locales.js'
const html=readFileSync(new URL('../calc/index.html',import.meta.url),'utf8')
assert(!html.includes('history-toggle'))
assert.match(html,/<button id="compare"[^>]*>Comparar carros<\/button>/)
for(const [lang,dict] of Object.entries(locales))assert(dict.compareTitle?.trim(),lang)
