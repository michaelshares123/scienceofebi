import {replay} from './model.js';
self.onmessage=({data:{s,kind}})=>self.postMessage(replay(s,10000,kind));
