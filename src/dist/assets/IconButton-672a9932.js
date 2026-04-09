import{r as x,R as d}from"./index-1d2156ef.js";import{c as j}from"./index-82f78a07.js";import{f as q,b as H,u as M,a as U}from"./Transition-f5b14874.js";import{B as F}from"./Button-e3d04f1d.js";var G=function(e){return function(t){return!e||!t?"":Array.isArray(t)?j(t.filter(function(n){return!!n}).map(function(n){return"".concat(e,"-").concat(n)})):"".concat(e,"-").concat(t)}},k=x.createContext({});k.Provider;function E(){var e=x.useContext(k)||{},t=e.classPrefix,n=t===void 0?"rs-":t,r=e.csp,i=e.disableInlineStyles,a=i===void 0?!1:i;return{classPrefix:n,csp:r,disableInlineStyles:a}}function J(){var e=E().classPrefix,t="".concat(e,"icon");return[t,G(t)]}var S=[],m=[];function Q(e){var t=document.createElement("style");return t.setAttribute("type","text/css"),t.setAttribute("data-insert-css","rsuite-icons"),e&&t.setAttribute("nonce",e),t}function V(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.prepend===!0?"prepend":"append",r=t.container||document.querySelector("head");if(!r)throw new Error("No container found to insert CSS.");var i=S.indexOf(r);i===-1&&(i=S.push(r)-1,m[i]={});var a;return m[i][n]?a=m[i][n]:(a=Q(t.nonce),m[i][n]=a,n==="prepend"?r.insertBefore(a,r.firstChild):r.appendChild(a)),e.charCodeAt(0)===65279&&(e=e.slice(1)),a.styleSheet?a.styleSheet.cssText+=e:a.textContent+=e,a}var Z=function(){var e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:"rs-";return".".concat(e,`icon {
  display: -webkit-inline-box;
  display: -ms-inline-flexbox;
  display: inline-flex;
  -webkit-box-align: center;
      -ms-flex-align: center;
          align-items: center;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  vertical-align: middle;
}
.`).concat(e,`icon[tabindex] {
  cursor: pointer;
}
.`).concat(e,`icon-spin {
  -webkit-animation: icon-spin 2s infinite linear;
          animation: icon-spin 2s infinite linear;
}
.`).concat(e,`icon-pulse {
  -webkit-animation: icon-spin 1s infinite steps(8);
          animation: icon-spin 1s infinite steps(8);
}
.`).concat(e,`icon-flip-horizontal {
  -webkit-transform: scaleX(-1);
      -ms-transform: scaleX(-1);
          transform: scaleX(-1);
}
.`).concat(e,`icon-flip-vertical {
  -webkit-transform: scaleY(-1);
      -ms-transform: scaleY(-1);
          transform: scaleY(-1);
}
@-webkit-keyframes icon-spin {
  0% {
    -webkit-transform: rotate(0deg);
            transform: rotate(0deg);
  }
  100% {
    -webkit-transform: rotate(359deg);
            transform: rotate(359deg);
  }
}
@keyframes icon-spin {
  0% {
    -webkit-transform: rotate(0deg);
            transform: rotate(0deg);
  }
  100% {
    -webkit-transform: rotate(359deg);
            transform: rotate(359deg);
  }
}`)},I=!1,K=function(){var e=E(),t=e.csp,n=e.classPrefix,r=e.disableInlineStyles;x.useEffect(function(){!I&&!r&&(V(Z(n),{prepend:!0,nonce:t==null?void 0:t.nonce}),I=!0)},[])};const ee=K;function P(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=new Array(t);n<t;n++)r[n]=e[n];return r}function te(e){if(Array.isArray(e))return e}function p(e,t,n){return t in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function ne(e,t){var n=e==null?null:typeof Symbol<"u"&&e[Symbol.iterator]||e["@@iterator"];if(n!=null){var r=[],i=!0,a=!1,o,s;try{for(n=n.call(e);!(i=(o=n.next()).done)&&(r.push(o.value),!(t&&r.length===t));i=!0);}catch(c){a=!0,s=c}finally{try{!i&&n.return!=null&&n.return()}finally{if(a)throw s}}return r}}function re(){throw new TypeError("Invalid attempt to destructure non-iterable instance.\\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}function C(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]!=null?arguments[t]:{},r=Object.keys(n);typeof Object.getOwnPropertySymbols=="function"&&(r=r.concat(Object.getOwnPropertySymbols(n).filter(function(i){return Object.getOwnPropertyDescriptor(n,i).enumerable}))),r.forEach(function(i){p(e,i,n[i])})}return e}function ie(e,t){if(e==null)return{};var n=ae(e,t),r,i;if(Object.getOwnPropertySymbols){var a=Object.getOwnPropertySymbols(e);for(i=0;i<a.length;i++)r=a[i],!(t.indexOf(r)>=0)&&Object.prototype.propertyIsEnumerable.call(e,r)&&(n[r]=e[r])}return n}function ae(e,t){if(e==null)return{};var n={},r=Object.keys(e),i,a;for(a=0;a<r.length;a++)i=r[a],!(t.indexOf(i)>=0)&&(n[i]=e[i]);return n}function N(e,t){return te(e)||ne(e,t)||oe(e,t)||re()}function oe(e,t){if(e){if(typeof e=="string")return P(e,t);var n=Object.prototype.toString.call(e).slice(8,-1);if(n==="Object"&&e.constructor&&(n=e.constructor.name),n==="Map"||n==="Set")return Array.from(n);if(n==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n))return P(e,t)}}function se(e){var t={};return Object.entries(e).forEach(function(n){var r=N(n,2),i=r[0],a=r[1];typeof a<"u"&&(t[i]=a)}),t}var A=d.forwardRef(function(e,t){var n=e.as,r=n===void 0?"svg":n,i=e.spin,a=e.pulse,o=e.flip,s=e.fill,c=s===void 0?"currentColor":s,y=e.className,f=e.rotate,v=e.children,b=e.viewBox,l=e.size,z=e.width,$=e.height,w=e.style,R=ie(e,["as","spin","pulse","flip","fill","className","rotate","children","viewBox","size","width","height","style"]),O=N(J(),2),D=O[0],g=O[1],u,T=j(y,D,(u={},p(u,g("spin"),i),p(u,g("pulse"),a),p(u,g("flip-".concat(o)),!!o),u)),X={msTransform:"rotate(".concat(f,"deg)"),transform:"rotate(".concat(f,"deg)")};ee();var h,Y=(h=l??z)!==null&&h!==void 0?h:"1em",_,L=(_=l??$)!==null&&_!==void 0?_:"1em",W=se({width:Y,height:L,fill:c,viewBox:b,className:T,style:f?C({},X,w):w});return d.createElement(r,C({"aria-hidden":!0,focusable:!1,ref:t},W,R),v)});A.displayName="Icon";const le=A;function ce(e,t,n){return t in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function fe(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]!=null?arguments[t]:{},r=Object.keys(n);typeof Object.getOwnPropertySymbols=="function"&&(r=r.concat(Object.getOwnPropertySymbols(n).filter(function(i){return Object.getOwnPropertyDescriptor(n,i).enumerable}))),r.forEach(function(i){ce(e,i,n[i])})}return e}function ye(e){var t=e.as,n=e.ariaLabel,r=e.displayName,i=e.category,a=d.forwardRef(function(o,s){return d.createElement(le,fe({"aria-label":n,"data-category":i,ref:s,as:t},o))});return a.displayName=r,a}const B=q((e,t)=>{const{propsWithDefaults:n}=H("IconButton",e),{circle:r,children:i,className:a,classPrefix:o="btn-icon",placement:s="start",icon:c,...y}=n,{merge:f,withPrefix:v}=M(o),b=f(a,v());return d.createElement(F,U({},y,{ref:t,className:b,"data-shape":r?"circle":void 0,"data-placement":s,"data-with-text":typeof i<"u"||void 0}),c,i)});B.displayName="IconButton";const ve=B;export{ve as I,le as a,ye as c};
