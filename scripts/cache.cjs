// Run after editing the app, before publishing.
const fs=require('node:fs'), crypto=require('node:crypto')
process.chdir(__dirname+'/../calc')
const files=fs.readdirSync('.',{recursive:true}).filter(f=>fs.statSync(f).isFile()&&!['assets.js','sw.js'].includes(f)).sort()
const hash=crypto.createHash('sha256')
for(const file of files) hash.update(file).update(fs.readFileSync(file))
const version=hash.digest('hex').slice(0,16)
fs.writeFileSync('sw.js',fs.readFileSync('sw.js','utf8').replace(/assets\.js\?v=[a-f0-9]+/,'assets.js?v='+version))
fs.writeFileSync('assets.js','const version="'+version+'", assets='+JSON.stringify(['./',...files],null,2)+'\n')
