import {defineConfig} from 'vite'
export default defineConfig({
  build:{rolldownOptions:{
    input:['index.html','proof.html'],
    output:{codeSplitting:{groups:[
      {name:'three-core',test:/three\.core\.js$/,priority:30},
      {name:'webgl',test:/three\.module\.js$/,priority:20},
      {name:'scroll',test:/node_modules[\\/]gsap[\\/]/,priority:10}
    ]}}
  }},
  server:{fs:{allow:['..']}}
})
