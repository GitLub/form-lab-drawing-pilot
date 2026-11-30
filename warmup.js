(function(root){
'use strict';
// Shared by the original Warm-up and Academy. One source for the four examples.
const paths={
 lines:'<path d="M20 35L245 15M20 85L245 65M20 135L245 115"/><g fill="currentColor"><circle cx="20" cy="35" r="3"/><circle cx="245" cy="15" r="3"/></g>',
 circles:'<circle cx="75" cy="77" r="53"/><circle cx="200" cy="77" r="36"/><path d="M20 77H130M75 20V134" stroke-dasharray="4 6" stroke-width="1"/>',
 ellipses:'<ellipse cx="133" cy="77" rx="108" ry="42"/><path d="M18 77H248M133 22V132" stroke-dasharray="4 6" stroke-width="1"/>',
 curves:'<path d="M30 20C230 10 230 145 30 135M230 20C20 15 245 145 35 135"/>'
};
const api={paths};root.FormWarmup=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
