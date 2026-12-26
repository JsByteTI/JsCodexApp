'use strict';
global.console = new (require('node:console').Console)(process.stderr, process.stderr);
process.chdir('app');
require('./app/android/app.js');
