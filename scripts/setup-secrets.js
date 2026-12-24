const fs = require('fs');
const path = require('path');

const config = path.join(__dirname, '..', 'src', 'config');
const target = path.join(config, 'secrets.js');

if (!fs.existsSync(target)) {
  fs.copyFileSync(path.join(config, 'secrets.example.js'), target);
  console.log('Created src/config/secrets.js. Add your Spoonacular API key to it.');
}
