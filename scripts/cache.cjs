// Run after editing the app, before publishing.
const fs=require('node:fs'), crypto=require('node:crypto')
process.chdir(__dirname+'/../app')
const files=fs.readdirSync('.',{recursive:true}).filter(f=>fs.statSync(f).isFile()&&!['assets.js','sw.js'].includes(f)).sort()
const hash=crypto.createHash('sha256')
for(const file of files) hash.update(file).update(fs.readFileSync(file))
fs.writeFileSync('assets.js','const version="'+hash.digest('hex').slice(0,16)+'", assets='+JSON.stringify(['./',...files],null,2)+'\n')
