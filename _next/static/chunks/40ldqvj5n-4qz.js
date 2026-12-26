(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,854712,683544,749991,752869,891602,662703,972122,a=>{"use strict";a.s(["D",()=>am,"M",()=>an,"Q",()=>al,"T",()=>ap],749991),a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(56350);a.i(234051);var e=a.i(829389),f=a.i(436220),g=a.i(960398),h=a.i(971080),i=a.i(149454),j=a.i(803468),k=a.i(221728),l=a.i(811424);a.i(404041);var m=a.i(645975);a.i(534420),a.i(62238),a.i(443452);var n=b,o=a.i(120119);a.i(852634);var p=a.i(459088),q=a.i(162611);let r=q.m`
  :host {
    position: relative;
  }

  button {
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: transparent;
    padding: ${({spacing:a})=>a[1]};
  }

  /* -- Colors --------------------------------------------------- */
  button[data-type='accent'] wui-icon {
    color: ${({tokens:a})=>a.core.iconAccentPrimary};
  }

  button[data-type='neutral'][data-variant='primary'] wui-icon {
    color: ${({tokens:a})=>a.theme.iconInverse};
  }

  button[data-type='neutral'][data-variant='secondary'] wui-icon {
    color: ${({tokens:a})=>a.theme.iconDefault};
  }

  button[data-type='success'] wui-icon {
    color: ${({tokens:a})=>a.core.iconSuccess};
  }

  button[data-type='error'] wui-icon {
    color: ${({tokens:a})=>a.core.iconError};
  }

  /* -- Sizes --------------------------------------------------- */
  button[data-size='xs'] {
    width: 16px;
    height: 16px;

    border-radius: ${({borderRadius:a})=>a[1]};
  }

  button[data-size='sm'] {
    width: 20px;
    height: 20px;
    border-radius: ${({borderRadius:a})=>a[1]};
  }

  button[data-size='md'] {
    width: 24px;
    height: 24px;
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  button[data-size='lg'] {
    width: 28px;
    height: 28px;
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  button[data-size='xs'] wui-icon {
    width: 8px;
    height: 8px;
  }

  button[data-size='sm'] wui-icon {
    width: 12px;
    height: 12px;
  }

  button[data-size='md'] wui-icon {
    width: 16px;
    height: 16px;
  }

  button[data-size='lg'] wui-icon {
    width: 20px;
    height: 20px;
  }

  /* -- Hover --------------------------------------------------- */
  @media (hover: hover) {
    button[data-type='accent']:hover:enabled {
      background-color: ${({tokens:a})=>a.core.foregroundAccent010};
    }

    button[data-variant='primary'][data-type='neutral']:hover:enabled {
      background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    }

    button[data-variant='secondary'][data-type='neutral']:hover:enabled {
      background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    }

    button[data-type='success']:hover:enabled {
      background-color: ${({tokens:a})=>a.core.backgroundSuccess};
    }

    button[data-type='error']:hover:enabled {
      background-color: ${({tokens:a})=>a.core.backgroundError};
    }
  }

  /* -- Focus --------------------------------------------------- */
  button:focus-visible {
    box-shadow: 0 0 0 4px ${({tokens:a})=>a.core.foregroundAccent020};
  }

  /* -- Properties --------------------------------------------------- */
  button[data-full-width='true'] {
    width: 100%;
  }

  :host([fullWidth]) {
    width: 100%;
  }

  button[disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;var s=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let t=class extends n.f{constructor(){super(...arguments),this.icon="card",this.variant="primary",this.type="accent",this.size="md",this.iconSize=void 0,this.fullWidth=!1,this.disabled=!1}render(){return c.c`<button
      data-variant=${this.variant}
      data-type=${this.type}
      data-size=${this.size}
      data-full-width=${this.fullWidth}
      ?disabled=${this.disabled}
    >
      <wui-icon color="inherit" name=${this.icon} size=${(0,e.f)(this.iconSize)}></wui-icon>
    </button>`}};t.styles=[p.e,p.j,r],s([(0,o.f)()],t.prototype,"icon",void 0),s([(0,o.f)()],t.prototype,"variant",void 0),s([(0,o.f)()],t.prototype,"type",void 0),s([(0,o.f)()],t.prototype,"size",void 0),s([(0,o.f)()],t.prototype,"iconSize",void 0),s([(0,o.f)({type:Boolean})],t.prototype,"fullWidth",void 0),s([(0,o.f)({type:Boolean})],t.prototype,"disabled",void 0),t=s([(0,m.f)("wui-icon-button")],t),a.s([],683544),a.i(907170),a.i(869609),a.i(143053),a.i(421147),a.i(774339),a.i(79929),a.i(249536),a.i(956303);var u=a.i(365801),v=a.i(742710),w=a.i(401564),x=a.i(675457),y=a.i(150576),z=a.i(227302),A=a.i(653157),B=a.i(518887),C=a.i(769718);let D="INVALID_PAYMENT_CONFIG",E="INVALID_RECIPIENT",F="INVALID_ASSET",G="INVALID_AMOUNT",H="UNABLE_TO_INITIATE_PAYMENT",I="INVALID_CHAIN_NAMESPACE",J="GENERIC_PAYMENT_ERROR",K="UNABLE_TO_GET_EXCHANGES",L="ASSET_NOT_SUPPORTED",M="UNABLE_TO_GET_PAY_URL",N="UNABLE_TO_GET_BUY_STATUS",O="UNABLE_TO_GET_QUOTE",P="UNABLE_TO_GET_QUOTE_STATUS",Q="INVALID_RECIPIENT_ADDRESS_FOR_ASSET",R={[D]:"Invalid payment configuration",[E]:"Invalid recipient address",[F]:"Invalid asset specified",[G]:"Invalid payment amount",[Q]:"Invalid recipient address for the asset selected",UNKNOWN_ERROR:"Unknown payment error occurred",[H]:"Unable to initiate payment",[I]:"Invalid chain namespace",[J]:"Unable to process payment",[K]:"Unable to get exchanges",[L]:"Asset not supported by the selected exchange",[M]:"Unable to get payment URL",[N]:"Unable to get buy status",UNABLE_TO_GET_TOKEN_BALANCES:"Unable to get token balances",[O]:"Unable to get quote. Please choose a different token",[P]:"Unable to get quote status"};class S extends Error{get message(){return R[this.code]}constructor(a,b){super(R[a]),this.name="AppKitPayError",this.code=a,this.details=b,Error.captureStackTrace&&Error.captureStackTrace(this,S)}}var T=a.i(364258),U=a.i(82283),V=a.i(564126);let W="reown_test";var X=a.i(959204),Y=a.i(462579);function Z(a){if(!a)return null;let b=a.steps[0];return b&&b.type===am?b:null}function $(a,b=0){if(!a)return[];let c=a.steps.filter(a=>a.type===an),d=c.filter((a,c)=>c+1>b);return c.length>0&&c.length<3?d:[]}let _=new T.f({baseUrl:z.f.getApiUrl(),clientId:null});class aa extends Error{}function ab(){let{projectId:a,sdkType:b,sdkVersion:c}=U.f.state;return{projectId:a,st:b||"appkit",sv:c||"html-wagmi-4.2.2"}}async function ac(a,b){let c,d=(c=U.f.getSnapshot().projectId,`https://rpc.walletconnect.org/v1/json-rpc?projectId=${c}`),{sdkType:e,sdkVersion:f,projectId:g}=U.f.getSnapshot(),h={jsonrpc:"2.0",id:1,method:a,params:{...b||{},st:e,sv:f,projectId:g}},i=await fetch(d,{method:"POST",body:JSON.stringify(h),headers:{"Content-Type":"application/json"}}),j=await i.json();if(j.error)throw new aa(j.error.message);return j}async function ad(a){return(await ac("reown_getExchanges",a)).result}async function ae(a){return(await ac("reown_getExchangePayUrl",a)).result}let af=["eip155","solana"],ag={eip155:{native:{assetNamespace:"slip44",assetReference:"60"},defaultTokenNamespace:"erc20"},solana:{native:{assetNamespace:"slip44",assetReference:"501"},defaultTokenNamespace:"token"}},ah={56:"714",204:"714"};function ai(a,b){let{chainNamespace:c,chainId:d}=y.f.parseCaipNetworkId(a),e=ag[c];if(!e)throw Error(`Unsupported chain namespace for CAIP-19 formatting: ${c}`);let f=e.native.assetNamespace,g=e.native.assetReference;"native"!==b?(f=e.defaultTokenNamespace,g=b):"eip155"===c&&ah[d]&&(g=ah[d]);let h=`${c}:${d}`;return`${h}/${f}:${g}`}function aj(a){let b=x.f.bigNumber(a,{safe:!0});return b.lt(.001)?"<0.001":b.round(4).toString()}let ak="unknown",al="direct-transfer",am="deposit",an="transaction",ao=(0,u.s)({paymentAsset:{network:"eip155:1",asset:"0x0",metadata:{name:"0x0",symbol:"0x0",decimals:0}},recipient:"0x0",amount:0,isConfigured:!1,error:null,isPaymentInProgress:!1,exchanges:[],isLoading:!1,openInNewTab:!0,redirectUrl:void 0,payWithExchange:void 0,currentPayment:void 0,analyticsSet:!1,paymentId:void 0,choice:"pay",tokenBalances:{[w.f.CHAIN.EVM]:[],[w.f.CHAIN.SOLANA]:[]},isFetchingTokenBalances:!1,selectedPaymentAsset:null,quote:void 0,quoteStatus:"waiting",quoteError:null,isFetchingQuote:!1,selectedExchange:void 0,exchangeUrlForQuote:void 0,requestId:void 0}),ap={state:ao,subscribe:a=>(0,u.i)(ao,()=>a(ao)),subscribeKey:(a,b)=>(0,v.T)(ao,a,b),async handleOpenPay(a){this.resetState(),this.setPaymentConfig(a),this.initializeAnalytics(),function(){let{chainNamespace:a}=y.f.parseCaipNetworkId(ap.state.paymentAsset.network);if(!z.f.isAddress(ap.state.recipient,a))throw new S(Q,`Provide valid recipient address for namespace "${a}"`)}(),await this.prepareTokenLogo(),ao.isConfigured=!0,A.f.sendEvent({type:"track",event:"PAY_MODAL_OPEN",properties:{exchanges:ao.exchanges,configuration:{network:ao.paymentAsset.network,asset:ao.paymentAsset.asset,recipient:ao.recipient,amount:ao.amount}}}),await j.f.open({view:"Pay"})},resetState(){ao.paymentAsset={network:"eip155:1",asset:"0x0",metadata:{name:"0x0",symbol:"0x0",decimals:0}},ao.recipient="0x0",ao.amount=0,ao.isConfigured=!1,ao.error=null,ao.isPaymentInProgress=!1,ao.isLoading=!1,ao.currentPayment=void 0,ao.selectedExchange=void 0,ao.exchangeUrlForQuote=void 0,ao.requestId=void 0},resetQuoteState(){ao.quote=void 0,ao.quoteStatus="waiting",ao.quoteError=null,ao.isFetchingQuote=!1,ao.requestId=void 0},setPaymentConfig(a){if(!a.paymentAsset)throw new S(D);try{ao.choice=a.choice??"pay",ao.paymentAsset=a.paymentAsset,ao.recipient=a.recipient,ao.amount=a.amount,ao.openInNewTab=a.openInNewTab??!0,ao.redirectUrl=a.redirectUrl,ao.payWithExchange=a.payWithExchange,ao.error=null}catch(a){throw new S(D,a.message)}},setSelectedPaymentAsset(a){ao.selectedPaymentAsset=a},setSelectedExchange(a){ao.selectedExchange=a},setRequestId(a){ao.requestId=a},setPaymentInProgress(a){ao.isPaymentInProgress=a},getPaymentAsset:()=>ao.paymentAsset,getExchanges:()=>ao.exchanges,async fetchExchanges(){try{ao.isLoading=!0,ao.exchanges=(await ad({page:0})).exchanges.slice(0,2)}catch(a){throw l.f.showError(R.UNABLE_TO_GET_EXCHANGES),new S(K)}finally{ao.isLoading=!1}},async getAvailableExchanges(a){try{let b=a?.asset&&a?.network?ai(a.network,a.asset):void 0;return await ad({page:a?.page??0,asset:b,amount:a?.amount?.toString()})}catch(a){throw new S(K)}},async getPayUrl(a,b,c=!1){try{let d=Number(b.amount),e=await ae({exchangeId:a,asset:ai(b.network,b.asset),amount:d.toString(),recipient:`${b.network}:${b.recipient}`});return A.f.sendEvent({type:"track",event:"PAY_EXCHANGE_SELECTED",properties:{source:"pay",exchange:{id:a},configuration:{network:b.network,asset:b.asset,recipient:b.recipient,amount:d},currentPayment:{type:"exchange",exchangeId:a},headless:c}}),c&&(this.initiatePayment(),A.f.sendEvent({type:"track",event:"PAY_INITIATED",properties:{source:"pay",paymentId:ao.paymentId||ak,configuration:{network:b.network,asset:b.asset,recipient:b.recipient,amount:d},currentPayment:{type:"exchange",exchangeId:a}}})),e}catch(a){if(a instanceof Error&&a.message.includes("is not supported"))throw new S(L);throw Error(a.message)}},async generateExchangeUrlForQuote({exchangeId:a,paymentAsset:b,amount:c,recipient:d}){let e=await ae({exchangeId:a,asset:ai(b.network,b.asset),amount:c.toString(),recipient:d});ao.exchangeSessionId=e.sessionId,ao.exchangeUrlForQuote=e.url},async openPayUrl(a,b,c=!1){try{let d=await this.getPayUrl(a.exchangeId,b,c);if(!d)throw new S(M);let e=a.openInNewTab??!0;return z.f.openHref(d.url,e?"_blank":"_self"),d}catch(a){throw a instanceof S?ao.error=a.message:ao.error=R.GENERIC_PAYMENT_ERROR,new S(M)}},async onTransfer({chainNamespace:a,fromAddress:b,toAddress:c,amount:d,paymentAsset:e}){if(ao.currentPayment={type:"wallet",status:"IN_PROGRESS"},!ao.isPaymentInProgress)try{this.initiatePayment();let f=g.f.getAllRequestedCaipNetworks().find(a=>a.caipNetworkId===e.network);if(!f)throw Error("Target network not found");let i=g.f.state.activeCaipNetwork;switch(!C.f.isLowerCaseMatch(i?.caipNetworkId,f.caipNetworkId)&&await g.f.switchActiveNetwork(f),a){case w.f.CHAIN.EVM:"native"===e.asset&&(ao.currentPayment.result=await async function(a,b,c){if(b!==w.f.CHAIN.EVM)throw new S(I);if(!c.fromAddress)throw new S(D,"fromAddress is required for native EVM payments.");let d="string"==typeof c.amount?parseFloat(c.amount):c.amount;if(isNaN(d))throw new S(D);let e=a.metadata?.decimals??18,f=h.f.parseUnits(d.toString(),e);if("bigint"!=typeof f)throw new S(J);return await h.f.sendTransaction({chainNamespace:b,to:c.recipient,address:c.fromAddress,value:f,data:"0x"})??void 0}(e,a,{recipient:c,amount:d,fromAddress:b})),e.asset.startsWith("0x")&&(ao.currentPayment.result=await async function(a,b){if(!b.fromAddress)throw new S(D,"fromAddress is required for ERC20 EVM payments.");let c=a.asset,d=b.recipient,e=Number(a.metadata.decimals),f=h.f.parseUnits(b.amount.toString(),e);if(void 0===f)throw new S(J);return await h.f.writeContract({fromAddress:b.fromAddress,tokenAddress:c,args:[d,f],method:"transfer",abi:X.f.getERC20Abi(c),chainNamespace:w.f.CHAIN.EVM})??void 0}(e,{recipient:c,amount:d,fromAddress:b})),ao.currentPayment.status="SUCCESS";break;case w.f.CHAIN.SOLANA:ao.currentPayment.result=await async function(a,b){if(a!==w.f.CHAIN.SOLANA)throw new S(I);if(!b.fromAddress)throw new S(D,"fromAddress is required for Solana payments.");let c="string"==typeof b.amount?parseFloat(b.amount):b.amount;if(isNaN(c)||c<=0)throw new S(D,"Invalid payment amount.");try{if(!Y.f.getProvider(a))throw new S(J,"No Solana provider available.");let d=await h.f.sendTransaction({chainNamespace:w.f.CHAIN.SOLANA,to:b.recipient,value:c,tokenMint:b.tokenMint});if(!d)throw new S(J,"Transaction failed.");return d}catch(a){if(a instanceof S)throw a;throw new S(J,`Solana payment failed: ${a}`)}}(a,{recipient:c,amount:d,fromAddress:b,tokenMint:"native"===e.asset?void 0:e.asset}),ao.currentPayment.status="SUCCESS";break;default:throw new S(I)}}catch(a){throw a instanceof S?ao.error=a.message:ao.error=R.GENERIC_PAYMENT_ERROR,ao.currentPayment.status="FAILED",l.f.showError(ao.error),a}finally{ao.isPaymentInProgress=!1}},async onSendTransaction(a){try{let{namespace:b,transactionStep:c}=a;ap.initiatePayment();let d=g.f.getAllRequestedCaipNetworks().find(a=>a.caipNetworkId===ao.paymentAsset?.network);if(!d)throw Error("Target network not found");let e=g.f.state.activeCaipNetwork;if(C.f.isLowerCaseMatch(e?.caipNetworkId,d.caipNetworkId)||await g.f.switchActiveNetwork(d),b===w.f.CHAIN.EVM){let{from:a,to:d,data:e,value:f}=c.transaction;await h.f.sendTransaction({address:a,to:d,data:e,value:BigInt(f),chainNamespace:b})}else if(b===w.f.CHAIN.SOLANA){let{instructions:a}=c.transaction;await h.f.writeSolanaTransaction({instructions:a})}}catch(a){throw a instanceof S?ao.error=a.message:ao.error=R.GENERIC_PAYMENT_ERROR,l.f.showError(ao.error),a}finally{ao.isPaymentInProgress=!1}},getExchangeById:a=>ao.exchanges.find(b=>b.id===a),validatePayConfig(a){let{paymentAsset:b,recipient:c,amount:d}=a;if(!b)throw new S(D);if(!c)throw new S(E);if(!b.asset)throw new S(F);if(null==d||d<=0)throw new S(G)},async handlePayWithExchange(a){try{ao.currentPayment={type:"exchange",exchangeId:a};let{network:b,asset:c}=ao.paymentAsset,d={network:b,asset:c,amount:ao.amount,recipient:ao.recipient},e=await this.getPayUrl(a,d);if(!e)throw new S(H);return ao.currentPayment.sessionId=e.sessionId,ao.currentPayment.status="IN_PROGRESS",ao.currentPayment.exchangeId=a,this.initiatePayment(),{url:e.url,openInNewTab:ao.openInNewTab}}catch(a){return a instanceof S?ao.error=a.message:ao.error=R.GENERIC_PAYMENT_ERROR,ao.isPaymentInProgress=!1,l.f.showError(ao.error),null}},async getBuyStatus(a,b){try{let c=await async function(a){return(await ac("reown_getExchangeBuyStatus",a)).result}({sessionId:b,exchangeId:a});return("SUCCESS"===c.status||"FAILED"===c.status)&&A.f.sendEvent({type:"track",event:"SUCCESS"===c.status?"PAY_SUCCESS":"PAY_ERROR",properties:{message:"FAILED"===c.status?z.f.parseError(ao.error):void 0,source:"pay",paymentId:ao.paymentId||ak,configuration:{network:ao.paymentAsset.network,asset:ao.paymentAsset.asset,recipient:ao.recipient,amount:ao.amount},currentPayment:{type:"exchange",exchangeId:ao.currentPayment?.exchangeId,sessionId:ao.currentPayment?.sessionId,result:c.txHash}}}),c}catch(a){throw new S(N)}},async fetchTokensFromEOA({caipAddress:a,caipNetwork:b,namespace:c}){if(!a)return[];let{address:d}=y.f.parseCaipAddress(a),e=b;return c===w.f.CHAIN.EVM&&(e=void 0),await B.f.getMyTokensWithBalance({address:d,caipNetwork:e})},async fetchTokensFromExchange(){if(!ao.selectedExchange)return[];let a=Object.values((await async function(a){return await _.get({path:`/appkit/v1/transfers/assets/exchanges/${a}`,params:ab()})}(ao.selectedExchange.id)).assets).flat();return await Promise.all(a.map(async a=>{let b={chainId:a.network,address:`${a.network}:${a.asset}`,symbol:a.metadata.symbol,name:a.metadata.name,iconUrl:a.metadata.logoURI||"",price:0,quantity:{numeric:"0",decimals:a.metadata.decimals.toString()}},{chainNamespace:c}=y.f.parseCaipNetworkId(b.chainId),d=b.address;if(z.f.isCaipAddress(d)){let{address:a}=y.f.parseCaipAddress(d);d=a}return b.iconUrl=await f.f.getImageByToken(d??"",c).catch(()=>void 0)??"",b}))},async fetchTokens({caipAddress:a,caipNetwork:b,namespace:c}){try{ao.isFetchingTokenBalances=!0;let d=ao.selectedExchange?this.fetchTokensFromExchange():this.fetchTokensFromEOA({caipAddress:a,caipNetwork:b,namespace:c}),e=await d;ao.tokenBalances={...ao.tokenBalances,[c]:e}}catch(b){let a=b instanceof Error?b.message:"Unable to get token balances";l.f.showError(a)}finally{ao.isFetchingTokenBalances=!1}},async fetchQuote({amount:a,address:b,sourceToken:c,toToken:d,recipient:e}){try{ap.resetQuoteState(),ao.isFetchingQuote=!0;let f=await async function(a){let b=C.f.isLowerCaseMatch(a.sourceToken.network,a.toToken.network),c=C.f.isLowerCaseMatch(a.sourceToken.asset,a.toToken.asset);return b&&c?async function({sourceToken:a,toToken:b,amount:c,recipient:d}){let e=h.f.parseUnits(c,a.metadata.decimals),f=h.f.parseUnits(c,b.metadata.decimals);return Promise.resolve({type:al,origin:{amount:e?.toString()??"0",currency:a},destination:{amount:f?.toString()??"0",currency:b},fees:[{id:"service",label:"Service Fee",amount:"0",currency:b}],steps:[{requestId:al,type:"deposit",deposit:{amount:e?.toString()??"0",currency:a.asset,receiver:d}}],timeInSeconds:6})}(a):async function(a){let b=x.f.bigNumber(a.amount).times(10**a.toToken.metadata.decimals).toString(),{chainId:c,chainNamespace:d}=y.f.parseCaipNetworkId(a.sourceToken.network),{chainId:e,chainNamespace:f}=y.f.parseCaipNetworkId(a.toToken.network),g="native"===a.sourceToken.asset?(0,V.Z)(d):a.sourceToken.asset,h="native"===a.toToken.asset?(0,V.Z)(f):a.toToken.asset;return await _.post({path:"/appkit/v1/transfers/quote",body:{user:a.address,originChainId:c.toString(),originCurrency:g,destinationChainId:e.toString(),destinationCurrency:h,recipient:a.recipient,amount:b},params:ab()})}(a)}({amount:a,address:ao.selectedExchange?void 0:b,sourceToken:c,toToken:d,recipient:e});if(ao.selectedExchange){let a=Z(f);if(a){let b=`${c.network}:${a.deposit.receiver}`,d=x.f.formatNumber(a.deposit.amount,{decimals:c.metadata.decimals??0,round:8});await ap.generateExchangeUrlForQuote({exchangeId:ao.selectedExchange.id,paymentAsset:c,amount:d.toString(),recipient:b})}}ao.quote=f}catch(b){let a=R.UNABLE_TO_GET_QUOTE;if(b instanceof Error&&b.cause&&b.cause instanceof Response)try{let c=await b.cause.json();c.error&&"string"==typeof c.error&&(a=c.error)}catch{}throw ao.quoteError=a,l.f.showError(a),new S(O)}finally{ao.isFetchingQuote=!1}},async fetchQuoteStatus({requestId:a}){try{if(a===al){let a=ao.selectedExchange,b=ao.exchangeSessionId;if(a&&b){switch((await this.getBuyStatus(a.id,b)).status){case"IN_PROGRESS":case"UNKNOWN":default:ao.quoteStatus="waiting";break;case"SUCCESS":ao.quoteStatus="success",ao.isPaymentInProgress=!1;break;case"FAILED":ao.quoteStatus="failure",ao.isPaymentInProgress=!1}return}ao.quoteStatus="success";return}let{status:b}=await async function(a){return await _.get({path:"/appkit/v1/transfers/status",params:{requestId:a.requestId,...ab()}})}({requestId:a});ao.quoteStatus=b}catch{throw ao.quoteStatus="failure",new S(P)}},initiatePayment(){ao.isPaymentInProgress=!0,ao.paymentId=crypto.randomUUID()},initializeAnalytics(){ao.analyticsSet||(ao.analyticsSet=!0,this.subscribeKey("isPaymentInProgress",a=>{if(ao.currentPayment?.status&&"UNKNOWN"!==ao.currentPayment.status){let a={IN_PROGRESS:"PAY_INITIATED",SUCCESS:"PAY_SUCCESS",FAILED:"PAY_ERROR"}[ao.currentPayment.status];A.f.sendEvent({type:"track",event:a,properties:{message:"FAILED"===ao.currentPayment.status?z.f.parseError(ao.error):void 0,source:"pay",paymentId:ao.paymentId||ak,configuration:{network:ao.paymentAsset.network,asset:ao.paymentAsset.asset,recipient:ao.recipient,amount:ao.amount},currentPayment:{type:ao.currentPayment.type,exchangeId:ao.currentPayment.exchangeId,sessionId:ao.currentPayment.sessionId,result:ao.currentPayment.result}}})}}))},async prepareTokenLogo(){if(!ao.paymentAsset.metadata.logoURI)try{let{chainNamespace:a}=y.f.parseCaipNetworkId(ao.paymentAsset.network),b=await f.f.getImageByToken(ao.paymentAsset.asset,a);ao.paymentAsset.metadata.logoURI=b}catch{}}},aq=q.m`
  wui-separator {
    margin: var(--apkt-spacing-3) calc(var(--apkt-spacing-3) * -1) var(--apkt-spacing-2)
      calc(var(--apkt-spacing-3) * -1);
    width: calc(100% + var(--apkt-spacing-3) * 2);
  }

  .token-display {
    padding: var(--apkt-spacing-3) var(--apkt-spacing-3);
    border-radius: var(--apkt-borderRadius-5);
    background-color: var(--apkt-tokens-theme-backgroundPrimary);
    margin-top: var(--apkt-spacing-3);
    margin-bottom: var(--apkt-spacing-3);
  }

  .token-display wui-text {
    text-transform: none;
  }

  wui-loading-spinner {
    padding: var(--apkt-spacing-2);
  }

  .left-image-container {
    position: relative;
    justify-content: center;
    align-items: center;
  }

  .token-image {
    border-radius: ${({borderRadius:a})=>a.round};
    width: 40px;
    height: 40px;
  }

  .chain-image {
    position: absolute;
    width: 20px;
    height: 20px;
    bottom: -3px;
    right: -5px;
    border-radius: ${({borderRadius:a})=>a.round};
    border: 2px solid ${({tokens:a})=>a.theme.backgroundPrimary};
  }

  .payment-methods-container {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-top-right-radius: ${({borderRadius:a})=>a[8]};
    border-top-left-radius: ${({borderRadius:a})=>a[8]};
  }
`;var ar=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let as=class extends b.f{constructor(){super(),this.unsubscribe=[],this.amount=ap.state.amount,this.namespace=void 0,this.paymentAsset=ap.state.paymentAsset,this.activeConnectorIds=i.f.state.activeConnectorIds,this.caipAddress=void 0,this.exchanges=ap.state.exchanges,this.isLoading=ap.state.isLoading,this.initializeNamespace(),this.unsubscribe.push(ap.subscribeKey("amount",a=>this.amount=a)),this.unsubscribe.push(i.f.subscribeKey("activeConnectorIds",a=>this.activeConnectorIds=a)),this.unsubscribe.push(ap.subscribeKey("exchanges",a=>this.exchanges=a)),this.unsubscribe.push(ap.subscribeKey("isLoading",a=>this.isLoading=a)),ap.fetchExchanges(),ap.setSelectedExchange(void 0)}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`
      <wui-flex flexDirection="column">
        ${this.paymentDetailsTemplate()} ${this.paymentMethodsTemplate()}
      </wui-flex>
    `}paymentMethodsTemplate(){return c.c`
      <wui-flex flexDirection="column" padding="3" gap="2" class="payment-methods-container">
        ${this.payWithWalletTemplate()} ${this.templateSeparator()}
        ${this.templateExchangeOptions()}
      </wui-flex>
    `}initializeNamespace(){let a=g.f.state.activeChain;this.namespace=a,this.caipAddress=g.f.getAccountData(a)?.caipAddress,this.unsubscribe.push(g.f.subscribeChainProp("accountState",a=>{this.caipAddress=a?.caipAddress},a))}paymentDetailsTemplate(){let a=g.f.getAllRequestedCaipNetworks().find(a=>a.caipNetworkId===this.paymentAsset.network);return c.c`
      <wui-flex
        alignItems="center"
        justifyContent="space-between"
        .padding=${["6","8","6","8"]}
        gap="2"
      >
        <wui-flex alignItems="center" gap="1">
          <wui-text variant="h1-regular" color="primary">
            ${aj(this.amount||"0")}
          </wui-text>

          <wui-flex flexDirection="column">
            <wui-text variant="h6-regular" color="secondary">
              ${this.paymentAsset.metadata.symbol||"Unknown"}
            </wui-text>
            <wui-text variant="md-medium" color="secondary"
              >on ${a?.name||"Unknown"}</wui-text
            >
          </wui-flex>
        </wui-flex>

        <wui-flex class="left-image-container">
          <wui-image
            src=${(0,e.f)(this.paymentAsset.metadata.logoURI)}
            class="token-image"
          ></wui-image>
          <wui-image
            src=${(0,e.f)(f.f.getNetworkImage(a))}
            class="chain-image"
          ></wui-image>
        </wui-flex>
      </wui-flex>
    `}payWithWalletTemplate(){return!function(a){let{chainNamespace:b}=y.f.parseCaipNetworkId(a);return af.includes(b)}(this.paymentAsset.network)?c.c``:this.caipAddress?this.connectedWalletTemplate():this.disconnectedWalletTemplate()}connectedWalletTemplate(){let{name:a,image:b}=this.getWalletProperties({namespace:this.namespace});return c.c`
      <wui-flex flexDirection="column" gap="3">
        <wui-list-item
          type="secondary"
          boxColor="foregroundSecondary"
          @click=${this.onWalletPayment}
          .boxed=${!1}
          ?chevron=${!0}
          ?fullSize=${!1}
          ?rounded=${!0}
          data-testid="wallet-payment-option"
          imageSrc=${(0,e.f)(b)}
          imageSize="3xl"
        >
          <wui-text variant="lg-regular" color="primary">Pay with ${a}</wui-text>
        </wui-list-item>

        <wui-list-item
          type="secondary"
          icon="power"
          iconColor="error"
          @click=${this.onDisconnect}
          data-testid="disconnect-button"
          ?chevron=${!1}
          boxColor="foregroundSecondary"
        >
          <wui-text variant="lg-regular" color="secondary">Disconnect</wui-text>
        </wui-list-item>
      </wui-flex>
    `}disconnectedWalletTemplate(){return c.c`<wui-list-item
      type="secondary"
      boxColor="foregroundSecondary"
      variant="icon"
      iconColor="default"
      iconVariant="overlay"
      icon="wallet"
      @click=${this.onWalletPayment}
      ?chevron=${!0}
      data-testid="wallet-payment-option"
    >
      <wui-text variant="lg-regular" color="primary">Pay with wallet</wui-text>
    </wui-list-item>`}templateExchangeOptions(){if(this.isLoading)return c.c`<wui-flex justifyContent="center" alignItems="center">
        <wui-loading-spinner size="md"></wui-loading-spinner>
      </wui-flex>`;let a=this.exchanges.filter(a=>{var b;let c;return(b=this.paymentAsset,(c=g.f.getAllRequestedCaipNetworks().find(a=>a.caipNetworkId===b.network))&&c.testnet)?a.id===W:a.id!==W});return 0===a.length?c.c`<wui-flex justifyContent="center" alignItems="center">
        <wui-text variant="md-medium" color="primary">No exchanges available</wui-text>
      </wui-flex>`:a.map(a=>c.c`
        <wui-list-item
          type="secondary"
          boxColor="foregroundSecondary"
          @click=${()=>this.onExchangePayment(a)}
          data-testid="exchange-option-${a.id}"
          ?chevron=${!0}
          imageSrc=${(0,e.f)(a.imageUrl)}
        >
          <wui-text flexGrow="1" variant="lg-regular" color="primary">
            Pay with ${a.name}
          </wui-text>
        </wui-list-item>
      `)}templateSeparator(){return c.c`<wui-separator text="or" bgColor="secondary"></wui-separator>`}async onWalletPayment(){if(!this.namespace)throw Error("Namespace not found");this.caipAddress?k.f.push("PayQuote"):(await i.f.connect(),await j.f.open({view:"PayQuote"}))}onExchangePayment(a){ap.setSelectedExchange(a),k.f.push("PayQuote")}async onDisconnect(){try{await h.f.disconnect(),await j.f.open({view:"Pay"})}catch{console.error("Failed to disconnect"),l.f.showError("Failed to disconnect")}}getWalletProperties({namespace:a}){if(!a)return{name:void 0,image:void 0};let b=this.activeConnectorIds[a];if(!b)return{name:void 0,image:void 0};let c=i.f.getConnector({id:b,namespace:a});if(!c)return{name:void 0,image:void 0};let d=f.f.getConnectorImage(c);return{name:c.name,image:d}}};as.styles=aq,ar([(0,d.f)()],as.prototype,"amount",void 0),ar([(0,d.f)()],as.prototype,"namespace",void 0),ar([(0,d.f)()],as.prototype,"paymentAsset",void 0),ar([(0,d.f)()],as.prototype,"activeConnectorIds",void 0),ar([(0,d.f)()],as.prototype,"caipAddress",void 0),ar([(0,d.f)()],as.prototype,"exchanges",void 0),ar([(0,d.f)()],as.prototype,"isLoading",void 0),as=ar([(0,m.f)("w3m-pay-view")],as),a.s(["W3mPayView",0,as],752869);var at=b;a.i(653976);var au=a.i(293090),av=a.i(112699),aw=b;let ax=q.m`
  :host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .pulse-container {
    position: relative;
    width: var(--pulse-size);
    height: var(--pulse-size);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .pulse-rings {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .pulse-ring {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 2px solid var(--pulse-color);
    opacity: 0;
    animation: pulse var(--pulse-duration, 2s) ease-out infinite;
  }

  .pulse-content {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  @keyframes pulse {
    0% {
      transform: scale(0.5);
      opacity: var(--pulse-opacity, 0.3);
    }
    50% {
      opacity: calc(var(--pulse-opacity, 0.3) * 0.5);
    }
    100% {
      transform: scale(1.2);
      opacity: 0;
    }
  }
`;var ay=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let az={"accent-primary":q.i.tokens.core.backgroundAccentPrimary},aA=class extends aw.f{constructor(){super(...arguments),this.rings=3,this.duration=2,this.opacity=.3,this.size="200px",this.variant="accent-primary"}render(){let a=az[this.variant];this.style.cssText=`
      --pulse-size: ${this.size};
      --pulse-duration: ${this.duration}s;
      --pulse-color: ${a};
      --pulse-opacity: ${this.opacity};
    `;let b=Array.from({length:this.rings},(a,b)=>this.renderRing(b,this.rings));return c.c`
      <div class="pulse-container">
        <div class="pulse-rings">${b}</div>
        <div class="pulse-content">
          <slot></slot>
        </div>
      </div>
    `}renderRing(a,b){let d=a/b*this.duration,e=`animation-delay: ${d}s;`;return c.c`<div class="pulse-ring" style=${e}></div>`}};aA.styles=[p.e,ax],ay([(0,o.f)({type:Number})],aA.prototype,"rings",void 0),ay([(0,o.f)({type:Number})],aA.prototype,"duration",void 0),ay([(0,o.f)({type:Number})],aA.prototype,"opacity",void 0),ay([(0,o.f)()],aA.prototype,"size",void 0),ay([(0,o.f)()],aA.prototype,"variant",void 0),aA=ay([(0,m.f)("wui-pulse")],aA);let aB=[{id:"received",title:"Receiving funds",icon:"dollar"},{id:"processing",title:"Swapping asset",icon:"recycleHorizontal"},{id:"sending",title:"Sending asset to the recipient address",icon:"send"}],aC=["success","submitted","failure","timeout","refund"],aD=q.m`
  :host {
    display: block;
    height: 100%;
    width: 100%;
  }

  wui-image {
    border-radius: ${({borderRadius:a})=>a.round};
  }

  .token-badge-container {
    position: absolute;
    bottom: 6px;
    left: 50%;
    transform: translateX(-50%);
    border-radius: ${({borderRadius:a})=>a[4]};
    z-index: 3;
    min-width: 105px;
  }

  .token-badge-container.loading {
    background-color: ${({tokens:a})=>a.theme.backgroundPrimary};
    border: 3px solid ${({tokens:a})=>a.theme.backgroundPrimary};
  }

  .token-badge-container.success {
    background-color: ${({tokens:a})=>a.theme.backgroundPrimary};
    border: 3px solid ${({tokens:a})=>a.theme.backgroundPrimary};
  }

  .token-image-container {
    position: relative;
  }

  .token-image {
    border-radius: ${({borderRadius:a})=>a.round};
    width: 64px;
    height: 64px;
  }

  .token-image.success {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  .token-image.error {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  .token-image.loading {
    background: ${({colors:a})=>a.accent010};
  }

  .token-image wui-icon {
    width: 32px;
    height: 32px;
  }

  .token-badge {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border: 1px solid ${({tokens:a})=>a.theme.foregroundSecondary};
    border-radius: ${({borderRadius:a})=>a[4]};
  }

  .token-badge wui-text {
    white-space: nowrap;
  }

  .payment-lifecycle-container {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-top-right-radius: ${({borderRadius:a})=>a[6]};
    border-top-left-radius: ${({borderRadius:a})=>a[6]};
  }

  .payment-step-badge {
    padding: ${({spacing:a})=>a[1]} ${({spacing:a})=>a[2]};
    border-radius: ${({borderRadius:a})=>a[1]};
  }

  .payment-step-badge.loading {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  .payment-step-badge.error {
    background-color: ${({tokens:a})=>a.core.backgroundError};
  }

  .payment-step-badge.success {
    background-color: ${({tokens:a})=>a.core.backgroundSuccess};
  }

  .step-icon-container {
    position: relative;
    height: 40px;
    width: 40px;
    border-radius: ${({borderRadius:a})=>a.round};
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  .step-icon-box {
    position: absolute;
    right: -4px;
    bottom: -1px;
    padding: 2px;
    border-radius: ${({borderRadius:a})=>a.round};
    border: 2px solid ${({tokens:a})=>a.theme.backgroundPrimary};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  .step-icon-box.success {
    background-color: ${({tokens:a})=>a.core.backgroundSuccess};
  }
`;var aE=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aF={received:["pending","success","submitted"],processing:["success","submitted"],sending:["success","submitted"]},aG=class extends at.f{constructor(){super(),this.unsubscribe=[],this.pollingInterval=null,this.paymentAsset=ap.state.paymentAsset,this.quoteStatus=ap.state.quoteStatus,this.quote=ap.state.quote,this.amount=ap.state.amount,this.namespace=void 0,this.caipAddress=void 0,this.profileName=null,this.activeConnectorIds=i.f.state.activeConnectorIds,this.selectedExchange=ap.state.selectedExchange,this.initializeNamespace(),this.unsubscribe.push(ap.subscribeKey("quoteStatus",a=>this.quoteStatus=a),ap.subscribeKey("quote",a=>this.quote=a),i.f.subscribeKey("activeConnectorIds",a=>this.activeConnectorIds=a),ap.subscribeKey("selectedExchange",a=>this.selectedExchange=a))}connectedCallback(){super.connectedCallback(),this.startPolling()}disconnectedCallback(){super.disconnectedCallback(),this.stopPolling(),this.unsubscribe.forEach(a=>a())}render(){return c.c`
      <wui-flex flexDirection="column" .padding=${["3","0","0","0"]} gap="2">
        ${this.tokenTemplate()} ${this.paymentTemplate()} ${this.paymentLifecycleTemplate()}
      </wui-flex>
    `}tokenTemplate(){let a=aj(this.amount||"0"),b=this.paymentAsset.metadata.symbol??"Unknown",d=g.f.getAllRequestedCaipNetworks().find(a=>a.caipNetworkId===this.paymentAsset.network),h="failure"===this.quoteStatus||"timeout"===this.quoteStatus||"refund"===this.quoteStatus;return"success"===this.quoteStatus||"submitted"===this.quoteStatus?c.c`<wui-flex alignItems="center" justifyContent="center">
        <wui-flex justifyContent="center" alignItems="center" class="token-image success">
          <wui-icon name="checkmark" color="success" size="inherit"></wui-icon>
        </wui-flex>
      </wui-flex>`:h?c.c`<wui-flex alignItems="center" justifyContent="center">
        <wui-flex justifyContent="center" alignItems="center" class="token-image error">
          <wui-icon name="close" color="error" size="inherit"></wui-icon>
        </wui-flex>
      </wui-flex>`:c.c`
      <wui-flex alignItems="center" justifyContent="center">
        <wui-flex class="token-image-container">
          <wui-pulse size="125px" rings="3" duration="4" opacity="0.5" variant="accent-primary">
            <wui-flex justifyContent="center" alignItems="center" class="token-image loading">
              <wui-icon name="paperPlaneTitle" color="accent-primary" size="inherit"></wui-icon>
            </wui-flex>
          </wui-pulse>

          <wui-flex
            justifyContent="center"
            alignItems="center"
            class="token-badge-container loading"
          >
            <wui-flex
              alignItems="center"
              justifyContent="center"
              gap="01"
              padding="1"
              class="token-badge"
            >
              <wui-image
                src=${(0,e.f)(f.f.getNetworkImage(d))}
                class="chain-image"
                size="mdl"
              ></wui-image>

              <wui-text variant="lg-regular" color="primary">${a} ${b}</wui-text>
            </wui-flex>
          </wui-flex>
        </wui-flex>
      </wui-flex>
    `}paymentTemplate(){return c.c`
      <wui-flex flexDirection="column" gap="2" .padding=${["0","6","0","6"]}>
        ${this.renderPayment()}
        <wui-separator></wui-separator>
        ${this.renderWallet()}
      </wui-flex>
    `}paymentLifecycleTemplate(){let a=this.getStepsWithStatus();return c.c`
      <wui-flex flexDirection="column" padding="4" gap="2" class="payment-lifecycle-container">
        <wui-flex alignItems="center" justifyContent="space-between">
          <wui-text variant="md-regular" color="secondary">PAYMENT CYCLE</wui-text>

          ${this.renderPaymentCycleBadge()}
        </wui-flex>

        <wui-flex flexDirection="column" gap="5" .padding=${["2","0","2","0"]}>
          ${a.map(a=>this.renderStep(a))}
        </wui-flex>
      </wui-flex>
    `}renderPaymentCycleBadge(){let a="failure"===this.quoteStatus||"timeout"===this.quoteStatus||"refund"===this.quoteStatus,b="success"===this.quoteStatus||"submitted"===this.quoteStatus;if(a)return c.c`
        <wui-flex
          justifyContent="center"
          alignItems="center"
          class="payment-step-badge error"
          gap="1"
        >
          <wui-icon name="close" color="error" size="xs"></wui-icon>
          <wui-text variant="sm-regular" color="error">Failed</wui-text>
        </wui-flex>
      `;if(b)return c.c`
        <wui-flex
          justifyContent="center"
          alignItems="center"
          class="payment-step-badge success"
          gap="1"
        >
          <wui-icon name="checkmark" color="success" size="xs"></wui-icon>
          <wui-text variant="sm-regular" color="success">Completed</wui-text>
        </wui-flex>
      `;let d=this.quote?.timeInSeconds??0;return c.c`
      <wui-flex alignItems="center" justifyContent="space-between" gap="3">
        <wui-flex
          justifyContent="center"
          alignItems="center"
          class="payment-step-badge loading"
          gap="1"
        >
          <wui-icon name="clock" color="default" size="xs"></wui-icon>
          <wui-text variant="sm-regular" color="primary">Est. ${d} sec</wui-text>
        </wui-flex>

        <wui-icon name="chevronBottom" color="default" size="xxs"></wui-icon>
      </wui-flex>
    `}renderPayment(){let a=g.f.getAllRequestedCaipNetworks().find(a=>{let b=this.quote?.origin.currency.network;if(!b)return!1;let{chainId:c}=y.f.parseCaipNetworkId(b);return C.f.isLowerCaseMatch(a.id.toString(),c.toString())}),b=aj(x.f.formatNumber(this.quote?.origin.amount||"0",{decimals:this.quote?.origin.currency.metadata.decimals??0}).toString()),d=this.quote?.origin.currency.metadata.symbol??"Unknown";return c.c`
      <wui-flex
        alignItems="flex-start"
        justifyContent="space-between"
        .padding=${["3","0","3","0"]}
      >
        <wui-text variant="lg-regular" color="secondary">Payment Method</wui-text>

        <wui-flex flexDirection="column" alignItems="flex-end" gap="1">
          <wui-flex alignItems="center" gap="01">
            <wui-text variant="lg-regular" color="primary">${b}</wui-text>
            <wui-text variant="lg-regular" color="secondary">${d}</wui-text>
          </wui-flex>

          <wui-flex alignItems="center" gap="1">
            <wui-text variant="md-regular" color="secondary">on</wui-text>
            <wui-image
              src=${(0,e.f)(f.f.getNetworkImage(a))}
              size="xs"
            ></wui-image>
            <wui-text variant="md-regular" color="secondary">${a?.name}</wui-text>
          </wui-flex>
        </wui-flex>
      </wui-flex>
    `}renderWallet(){return c.c`
      <wui-flex
        alignItems="flex-start"
        justifyContent="space-between"
        .padding=${["3","0","3","0"]}
      >
        <wui-text variant="lg-regular" color="secondary"
          >${this.selectedExchange?"Exchange":"Wallet"}</wui-text
        >

        ${this.renderWalletText()}
      </wui-flex>
    `}renderWalletText(){let{image:a}=this.getWalletProperties({namespace:this.namespace}),{address:b}=this.caipAddress?y.f.parseCaipAddress(this.caipAddress):{},d=this.selectedExchange?.name;return this.selectedExchange?c.c`
        <wui-flex alignItems="center" justifyContent="flex-end" gap="1">
          <wui-text variant="lg-regular" color="primary">${d}</wui-text>
          <wui-image src=${(0,e.f)(this.selectedExchange.imageUrl)} size="mdl"></wui-image>
        </wui-flex>
      `:c.c`
      <wui-flex alignItems="center" justifyContent="flex-end" gap="1">
        <wui-text variant="lg-regular" color="primary">
          ${av.f.getTruncateString({string:this.profileName||b||d||"",charsStart:this.profileName?16:4,charsEnd:6*!this.profileName,truncate:this.profileName?"end":"middle"})}
        </wui-text>

        <wui-image src=${(0,e.f)(a)} size="mdl"></wui-image>
      </wui-flex>
    `}getStepsWithStatus(){return"failure"===this.quoteStatus||"timeout"===this.quoteStatus||"refund"===this.quoteStatus?aB.map(a=>({...a,status:"failed"})):aB.map(a=>{let b=(aF[a.id]??[]).includes(this.quoteStatus)?"completed":"pending";return{...a,status:b}})}renderStep({title:a,icon:b,status:d}){return c.c`
      <wui-flex alignItems="center" gap="3">
        <wui-flex justifyContent="center" alignItems="center" class="step-icon-container">
          <wui-icon name=${b} color="default" size="mdl"></wui-icon>

          <wui-flex alignItems="center" justifyContent="center" class=${(0,au.f)({"step-icon-box":!0,success:"completed"===d})}>
            ${this.renderStatusIndicator(d)}
          </wui-flex>
        </wui-flex>

        <wui-text variant="md-regular" color="primary">${a}</wui-text>
      </wui-flex>
    `}renderStatusIndicator(a){return"completed"===a?c.c`<wui-icon size="sm" color="success" name="checkmark"></wui-icon>`:"failed"===a?c.c`<wui-icon size="sm" color="error" name="close"></wui-icon>`:"pending"===a?c.c`<wui-loading-spinner color="accent-primary" size="sm"></wui-loading-spinner>`:null}startPolling(){this.pollingInterval||(this.fetchQuoteStatus(),this.pollingInterval=setInterval(()=>{this.fetchQuoteStatus()},3e3))}stopPolling(){this.pollingInterval&&(clearInterval(this.pollingInterval),this.pollingInterval=null)}async fetchQuoteStatus(){let a=ap.state.requestId;if(!a||aC.includes(this.quoteStatus))this.stopPolling();else try{await ap.fetchQuoteStatus({requestId:a}),aC.includes(this.quoteStatus)&&this.stopPolling()}catch{this.stopPolling()}}initializeNamespace(){let a=g.f.state.activeChain;this.namespace=a,this.caipAddress=g.f.getAccountData(a)?.caipAddress,this.profileName=g.f.getAccountData(a)?.profileName??null,this.unsubscribe.push(g.f.subscribeChainProp("accountState",a=>{this.caipAddress=a?.caipAddress,this.profileName=a?.profileName??null},a))}getWalletProperties({namespace:a}){if(!a)return{name:void 0,image:void 0};let b=this.activeConnectorIds[a];if(!b)return{name:void 0,image:void 0};let c=i.f.getConnector({id:b,namespace:a});if(!c)return{name:void 0,image:void 0};let d=f.f.getConnectorImage(c);return{name:c.name,image:d}}};aG.styles=aD,aE([(0,d.f)()],aG.prototype,"paymentAsset",void 0),aE([(0,d.f)()],aG.prototype,"quoteStatus",void 0),aE([(0,d.f)()],aG.prototype,"quote",void 0),aE([(0,d.f)()],aG.prototype,"amount",void 0),aE([(0,d.f)()],aG.prototype,"namespace",void 0),aE([(0,d.f)()],aG.prototype,"caipAddress",void 0),aE([(0,d.f)()],aG.prototype,"profileName",void 0),aE([(0,d.f)()],aG.prototype,"activeConnectorIds",void 0),aE([(0,d.f)()],aG.prototype,"selectedExchange",void 0),aG=aE([(0,m.f)("w3m-pay-loading-view")],aG),a.s(["W3mPayLoadingView",0,aG],891602);var aH=b;a.i(604415);var aI=b;a.i(780313);var aJ=a.i(315193);let aK=aJ.m`
  :host {
    display: block;
  }
`,aL=class extends aI.f{render(){return c.c`
      <wui-flex flexDirection="column" gap="4">
        <wui-flex alignItems="center" justifyContent="space-between">
          <wui-text variant="md-regular" color="secondary">Pay</wui-text>
          <wui-shimmer width="60px" height="16px" borderRadius="4xs" variant="light"></wui-shimmer>
        </wui-flex>

        <wui-flex alignItems="center" justifyContent="space-between">
          <wui-text variant="md-regular" color="secondary">Network Fee</wui-text>

          <wui-flex flexDirection="column" alignItems="flex-end" gap="2">
            <wui-shimmer
              width="75px"
              height="16px"
              borderRadius="4xs"
              variant="light"
            ></wui-shimmer>

            <wui-flex alignItems="center" gap="01">
              <wui-shimmer width="14px" height="14px" rounded variant="light"></wui-shimmer>
              <wui-shimmer
                width="49px"
                height="14px"
                borderRadius="4xs"
                variant="light"
              ></wui-shimmer>
            </wui-flex>
          </wui-flex>
        </wui-flex>

        <wui-flex alignItems="center" justifyContent="space-between">
          <wui-text variant="md-regular" color="secondary">Service Fee</wui-text>
          <wui-shimmer width="75px" height="16px" borderRadius="4xs" variant="light"></wui-shimmer>
        </wui-flex>
      </wui-flex>
    `}};aL.styles=[aK],aL=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,m.f)("w3m-pay-fees-skeleton")],aL);var aM=b;let aN=q.m`
  :host {
    display: block;
  }

  wui-image {
    border-radius: ${({borderRadius:a})=>a.round};
  }
`;var aO=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aP=class extends aM.f{constructor(){super(),this.unsubscribe=[],this.quote=ap.state.quote,this.unsubscribe.push(ap.subscribeKey("quote",a=>this.quote=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let a=x.f.formatNumber(this.quote?.origin.amount||"0",{decimals:this.quote?.origin.currency.metadata.decimals??0,round:6}).toString();return c.c`
      <wui-flex flexDirection="column" gap="4">
        <wui-flex alignItems="center" justifyContent="space-between">
          <wui-text variant="md-regular" color="secondary">Pay</wui-text>
          <wui-text variant="md-regular" color="primary">
            ${a} ${this.quote?.origin.currency.metadata.symbol||"Unknown"}
          </wui-text>
        </wui-flex>

        ${this.quote&&this.quote.fees.length>0?this.quote.fees.map(a=>this.renderFee(a)):null}
      </wui-flex>
    `}renderFee(a){let b="network"===a.id,d=x.f.formatNumber(a.amount||"0",{decimals:a.currency.metadata.decimals??0,round:6}).toString();if(b){let b=g.f.getAllRequestedCaipNetworks().find(b=>C.f.isLowerCaseMatch(b.caipNetworkId,a.currency.network));return c.c`
        <wui-flex alignItems="center" justifyContent="space-between">
          <wui-text variant="md-regular" color="secondary">${a.label}</wui-text>

          <wui-flex flexDirection="column" alignItems="flex-end" gap="2">
            <wui-text variant="md-regular" color="primary">
              ${d} ${a.currency.metadata.symbol||"Unknown"}
            </wui-text>

            <wui-flex alignItems="center" gap="01">
              <wui-image
                src=${(0,e.f)(f.f.getNetworkImage(b))}
                size="xs"
              ></wui-image>
              <wui-text variant="sm-regular" color="secondary">
                ${b?.name||"Unknown"}
              </wui-text>
            </wui-flex>
          </wui-flex>
        </wui-flex>
      `}return c.c`
      <wui-flex alignItems="center" justifyContent="space-between">
        <wui-text variant="md-regular" color="secondary">${a.label}</wui-text>
        <wui-text variant="md-regular" color="primary">
          ${d} ${a.currency.metadata.symbol||"Unknown"}
        </wui-text>
      </wui-flex>
    `}};aP.styles=[aN],aO([(0,d.f)()],aP.prototype,"quote",void 0),aP=aO([(0,m.f)("w3m-pay-fees")],aP);var aQ=b;let aR=q.m`
  :host {
    display: block;
    width: 100%;
  }

  .disabled-container {
    padding: ${({spacing:a})=>a[2]};
    min-height: 168px;
  }

  wui-icon {
    width: ${({spacing:a})=>a[8]};
    height: ${({spacing:a})=>a[8]};
  }

  wui-flex > wui-text {
    max-width: 273px;
  }
`;var aS=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aT=class extends aQ.f{constructor(){super(),this.unsubscribe=[],this.selectedExchange=ap.state.selectedExchange,this.unsubscribe.push(ap.subscribeKey("selectedExchange",a=>this.selectedExchange=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let a=!!this.selectedExchange;return c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        gap="3"
        class="disabled-container"
      >
        <wui-icon name="coins" color="default" size="inherit"></wui-icon>

        <wui-text variant="md-regular" color="primary" align="center">
          You don't have enough funds to complete this transaction
        </wui-text>

        ${a?null:c.c`<wui-button
              size="md"
              variant="neutral-secondary"
              @click=${this.dispatchConnectOtherWalletEvent.bind(this)}
              >Connect other wallet</wui-button
            >`}
      </wui-flex>
    `}dispatchConnectOtherWalletEvent(){this.dispatchEvent(new CustomEvent("connectOtherWallet",{detail:!0,bubbles:!0,composed:!0}))}};aT.styles=[aR],aS([(0,o.f)({type:Array})],aT.prototype,"selectedExchange",void 0),aT=aS([(0,m.f)("w3m-pay-options-empty")],aT);var aU=b;let aV=q.m`
  :host {
    display: block;
    width: 100%;
  }

  .pay-options-container {
    max-height: 196px;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
  }

  .pay-options-container::-webkit-scrollbar {
    display: none;
  }

  .pay-option-container {
    border-radius: ${({borderRadius:a})=>a[4]};
    padding: ${({spacing:a})=>a[3]};
    min-height: 60px;
  }

  .token-images-container {
    position: relative;
    justify-content: center;
    align-items: center;
  }

  .chain-image {
    position: absolute;
    bottom: -3px;
    right: -5px;
    border: 2px solid ${({tokens:a})=>a.theme.foregroundSecondary};
  }
`,aW=class extends aU.f{render(){return c.c`
      <wui-flex flexDirection="column" gap="2" class="pay-options-container">
        ${this.renderOptionEntry()} ${this.renderOptionEntry()} ${this.renderOptionEntry()}
      </wui-flex>
    `}renderOptionEntry(){return c.c`
      <wui-flex
        alignItems="center"
        justifyContent="space-between"
        gap="2"
        class="pay-option-container"
      >
        <wui-flex alignItems="center" gap="2">
          <wui-flex class="token-images-container">
            <wui-shimmer
              width="32px"
              height="32px"
              rounded
              variant="light"
              class="token-image"
            ></wui-shimmer>
            <wui-shimmer
              width="16px"
              height="16px"
              rounded
              variant="light"
              class="chain-image"
            ></wui-shimmer>
          </wui-flex>

          <wui-flex flexDirection="column" gap="1">
            <wui-shimmer
              width="74px"
              height="16px"
              borderRadius="4xs"
              variant="light"
            ></wui-shimmer>
            <wui-shimmer
              width="46px"
              height="14px"
              borderRadius="4xs"
              variant="light"
            ></wui-shimmer>
          </wui-flex>
        </wui-flex>
      </wui-flex>
    `}};aW.styles=[aV],aW=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,m.f)("w3m-pay-options-skeleton")],aW);var aX=b,aY=a.i(608601);let aZ=q.m`
  :host {
    display: block;
    width: 100%;
  }

  .pay-options-container {
    max-height: 196px;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
    mask-image: var(--options-mask-image);
    -webkit-mask-image: var(--options-mask-image);
  }

  .pay-options-container::-webkit-scrollbar {
    display: none;
  }

  .pay-option-container {
    cursor: pointer;
    border-radius: ${({borderRadius:a})=>a[4]};
    padding: ${({spacing:a})=>a[3]};
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-1"]};
    will-change: background-color;
  }

  .token-images-container {
    position: relative;
    justify-content: center;
    align-items: center;
  }

  .token-image {
    border-radius: ${({borderRadius:a})=>a.round};
    width: 32px;
    height: 32px;
  }

  .chain-image {
    position: absolute;
    width: 16px;
    height: 16px;
    bottom: -3px;
    right: -5px;
    border-radius: ${({borderRadius:a})=>a.round};
    border: 2px solid ${({tokens:a})=>a.theme.backgroundPrimary};
  }

  @media (hover: hover) and (pointer: fine) {
    .pay-option-container:hover {
      background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    }
  }
`;var a$=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let a_=class extends aX.f{constructor(){super(),this.unsubscribe=[],this.options=[],this.selectedPaymentAsset=null}disconnectedCallback(){this.unsubscribe.forEach(a=>a()),this.resizeObserver?.disconnect();let a=this.shadowRoot?.querySelector(".pay-options-container");a?.removeEventListener("scroll",this.handleOptionsListScroll.bind(this))}firstUpdated(){let a=this.shadowRoot?.querySelector(".pay-options-container");a&&(requestAnimationFrame(this.handleOptionsListScroll.bind(this)),a?.addEventListener("scroll",this.handleOptionsListScroll.bind(this)),this.resizeObserver=new ResizeObserver(()=>{this.handleOptionsListScroll()}),this.resizeObserver?.observe(a),this.handleOptionsListScroll())}render(){return c.c`
      <wui-flex flexDirection="column" gap="2" class="pay-options-container">
        ${this.options.map(a=>this.payOptionTemplate(a))}
      </wui-flex>
    `}payOptionTemplate(a){let{network:b,metadata:d,asset:h,amount:i="0"}=a,j=g.f.getAllRequestedCaipNetworks().find(a=>a.caipNetworkId===b),k=`${b}:${h}`,l=`${this.selectedPaymentAsset?.network}:${this.selectedPaymentAsset?.asset}`,m=x.f.bigNumber(i,{safe:!0}),n=m.gt(0);return c.c`
      <wui-flex
        alignItems="center"
        justifyContent="space-between"
        gap="2"
        @click=${()=>this.onSelect?.(a)}
        class="pay-option-container"
      >
        <wui-flex alignItems="center" gap="2">
          <wui-flex class="token-images-container">
            <wui-image
              src=${(0,e.f)(d.logoURI)}
              class="token-image"
              size="3xl"
            ></wui-image>
            <wui-image
              src=${(0,e.f)(f.f.getNetworkImage(j))}
              class="chain-image"
              size="md"
            ></wui-image>
          </wui-flex>

          <wui-flex flexDirection="column" gap="1">
            <wui-text variant="lg-regular" color="primary">${d.symbol}</wui-text>
            ${n?c.c`<wui-text variant="sm-regular" color="secondary">
                  ${m.round(6).toString()} ${d.symbol}
                </wui-text>`:null}
          </wui-flex>
        </wui-flex>

        ${k===l?c.c`<wui-icon name="checkmark" size="md" color="success"></wui-icon>`:null}
      </wui-flex>
    `}handleOptionsListScroll(){let a=this.shadowRoot?.querySelector(".pay-options-container");a&&(a.scrollHeight>300?(a.style.setProperty("--options-mask-image",`linear-gradient(
          to bottom,
          rgba(0, 0, 0, calc(1 - var(--options-scroll--top-opacity))) 0px,
          rgba(200, 200, 200, calc(1 - var(--options-scroll--top-opacity))) 1px,
          black 50px,
          black calc(100% - 50px),
          rgba(155, 155, 155, calc(1 - var(--options-scroll--bottom-opacity))) calc(100% - 1px),
          rgba(0, 0, 0, calc(1 - var(--options-scroll--bottom-opacity))) 100%
        )`),a.style.setProperty("--options-scroll--top-opacity",aY.f.interpolate([0,50],[0,1],a.scrollTop).toString()),a.style.setProperty("--options-scroll--bottom-opacity",aY.f.interpolate([0,50],[0,1],a.scrollHeight-a.scrollTop-a.offsetHeight).toString())):(a.style.setProperty("--options-mask-image","none"),a.style.setProperty("--options-scroll--top-opacity","0"),a.style.setProperty("--options-scroll--bottom-opacity","0")))}};a_.styles=[aZ],a$([(0,o.f)({type:Array})],a_.prototype,"options",void 0),a$([(0,o.f)()],a_.prototype,"selectedPaymentAsset",void 0),a$([(0,o.f)()],a_.prototype,"onSelect",void 0),a_=a$([(0,m.f)("w3m-pay-options")],a_);let a0=q.m`
  .payment-methods-container {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-top-right-radius: ${({borderRadius:a})=>a[5]};
    border-top-left-radius: ${({borderRadius:a})=>a[5]};
  }

  .pay-options-container {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    border-radius: ${({borderRadius:a})=>a[5]};
    padding: ${({spacing:a})=>a[1]};
  }

  w3m-tooltip-trigger {
    display: flex;
    align-items: center;
    justify-content: center;
    max-width: fit-content;
  }

  wui-image {
    border-radius: ${({borderRadius:a})=>a.round};
  }

  w3m-pay-options.disabled {
    opacity: 0.5;
    pointer-events: none;
  }
`;var a1=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let a2={eip155:{icon:"ethereum",label:"EVM"},solana:{icon:"solana",label:"Solana"},bip122:{icon:"bitcoin",label:"Bitcoin"},ton:{icon:"ton",label:"Ton"}},a3=class extends aH.f{constructor(){super(),this.unsubscribe=[],this.profileName=null,this.paymentAsset=ap.state.paymentAsset,this.namespace=void 0,this.caipAddress=void 0,this.amount=ap.state.amount,this.recipient=ap.state.recipient,this.activeConnectorIds=i.f.state.activeConnectorIds,this.selectedPaymentAsset=ap.state.selectedPaymentAsset,this.selectedExchange=ap.state.selectedExchange,this.isFetchingQuote=ap.state.isFetchingQuote,this.quoteError=ap.state.quoteError,this.quote=ap.state.quote,this.isFetchingTokenBalances=ap.state.isFetchingTokenBalances,this.tokenBalances=ap.state.tokenBalances,this.isPaymentInProgress=ap.state.isPaymentInProgress,this.exchangeUrlForQuote=ap.state.exchangeUrlForQuote,this.completedTransactionsCount=0,this.unsubscribe.push(ap.subscribeKey("paymentAsset",a=>this.paymentAsset=a)),this.unsubscribe.push(ap.subscribeKey("tokenBalances",a=>this.onTokenBalancesChanged(a))),this.unsubscribe.push(ap.subscribeKey("isFetchingTokenBalances",a=>this.isFetchingTokenBalances=a)),this.unsubscribe.push(i.f.subscribeKey("activeConnectorIds",a=>this.activeConnectorIds=a)),this.unsubscribe.push(ap.subscribeKey("selectedPaymentAsset",a=>this.selectedPaymentAsset=a)),this.unsubscribe.push(ap.subscribeKey("isFetchingQuote",a=>this.isFetchingQuote=a)),this.unsubscribe.push(ap.subscribeKey("quoteError",a=>this.quoteError=a)),this.unsubscribe.push(ap.subscribeKey("quote",a=>this.quote=a)),this.unsubscribe.push(ap.subscribeKey("amount",a=>this.amount=a)),this.unsubscribe.push(ap.subscribeKey("recipient",a=>this.recipient=a)),this.unsubscribe.push(ap.subscribeKey("isPaymentInProgress",a=>this.isPaymentInProgress=a)),this.unsubscribe.push(ap.subscribeKey("selectedExchange",a=>this.selectedExchange=a)),this.unsubscribe.push(ap.subscribeKey("exchangeUrlForQuote",a=>this.exchangeUrlForQuote=a)),this.resetQuoteState(),this.initializeNamespace(),this.fetchTokens()}disconnectedCallback(){super.disconnectedCallback(),this.resetAssetsState(),this.unsubscribe.forEach(a=>a())}updated(a){super.updated(a),a.has("selectedPaymentAsset")&&this.fetchQuote()}render(){return c.c`
      <wui-flex flexDirection="column">
        ${this.profileTemplate()}

        <wui-flex
          flexDirection="column"
          gap="4"
          class="payment-methods-container"
          .padding=${["4","4","5","4"]}
        >
          ${this.paymentOptionsViewTemplate()} ${this.amountWithFeeTemplate()}

          <wui-flex
            alignItems="center"
            justifyContent="space-between"
            .padding=${["1","0","1","0"]}
          >
            <wui-separator></wui-separator>
          </wui-flex>

          ${this.paymentActionsTemplate()}
        </wui-flex>
      </wui-flex>
    `}profileTemplate(){if(this.selectedExchange){let a=x.f.formatNumber(this.quote?.origin.amount,{decimals:this.quote?.origin.currency.metadata.decimals??0}).toString();return c.c`
        <wui-flex
          .padding=${["4","3","4","3"]}
          alignItems="center"
          justifyContent="space-between"
          gap="2"
        >
          <wui-text variant="lg-regular" color="secondary">Paying with</wui-text>

          ${this.quote?c.c`<wui-text variant="lg-regular" color="primary">
                ${x.f.bigNumber(a,{safe:!0}).round(6).toString()}
                ${this.quote.origin.currency.metadata.symbol}
              </wui-text>`:c.c`<wui-shimmer width="80px" height="18px" variant="light"></wui-shimmer>`}
        </wui-flex>
      `}let a=z.f.getPlainAddress(this.caipAddress)??"",{name:b,image:d}=this.getWalletProperties({namespace:this.namespace}),{icon:f,label:g}=a2[this.namespace]??{};return c.c`
      <wui-flex
        .padding=${["4","3","4","3"]}
        alignItems="center"
        justifyContent="space-between"
        gap="2"
      >
        <wui-wallet-switch
          profileName=${(0,e.f)(this.profileName)}
          address=${(0,e.f)(a)}
          imageSrc=${(0,e.f)(d)}
          alt=${(0,e.f)(b)}
          @click=${this.onConnectOtherWallet.bind(this)}
          data-testid="wui-wallet-switch"
        ></wui-wallet-switch>

        <wui-wallet-switch
          profileName=${(0,e.f)(g)}
          address=${(0,e.f)(a)}
          icon=${(0,e.f)(f)}
          iconSize="xs"
          .enableGreenCircle=${!1}
          alt=${(0,e.f)(g)}
          @click=${this.onConnectOtherWallet.bind(this)}
          data-testid="wui-wallet-switch"
        ></wui-wallet-switch>
      </wui-flex>
    `}initializeNamespace(){let a=g.f.state.activeChain;this.namespace=a,this.caipAddress=g.f.getAccountData(a)?.caipAddress,this.profileName=g.f.getAccountData(a)?.profileName??null,this.unsubscribe.push(g.f.subscribeChainProp("accountState",a=>this.onAccountStateChanged(a),a))}async fetchTokens(){if(this.namespace){let a;if(this.caipAddress){let{chainId:b,chainNamespace:c}=y.f.parseCaipAddress(this.caipAddress),d=`${c}:${b}`;a=g.f.getAllRequestedCaipNetworks().find(a=>a.caipNetworkId===d)}await ap.fetchTokens({caipAddress:this.caipAddress,caipNetwork:a,namespace:this.namespace})}}fetchQuote(){if(this.amount&&this.recipient&&this.selectedPaymentAsset&&this.paymentAsset){let{address:a}=this.caipAddress?y.f.parseCaipAddress(this.caipAddress):{};ap.fetchQuote({amount:this.amount.toString(),address:a,sourceToken:this.selectedPaymentAsset,toToken:this.paymentAsset,recipient:this.recipient})}}getWalletProperties({namespace:a}){if(!a)return{name:void 0,image:void 0};let b=this.activeConnectorIds[a];if(!b)return{name:void 0,image:void 0};let c=i.f.getConnector({id:b,namespace:a});if(!c)return{name:void 0,image:void 0};let d=f.f.getConnectorImage(c);return{name:c.name,image:d}}paymentOptionsViewTemplate(){return c.c`
      <wui-flex flexDirection="column" gap="2">
        <wui-text variant="sm-regular" color="secondary">CHOOSE PAYMENT OPTION</wui-text>
        <wui-flex class="pay-options-container">${this.paymentOptionsTemplate()}</wui-flex>
      </wui-flex>
    `}paymentOptionsTemplate(){let a=this.getPaymentAssetFromTokenBalances();if(this.isFetchingTokenBalances)return c.c`<w3m-pay-options-skeleton></w3m-pay-options-skeleton>`;if(0===a.length)return c.c`<w3m-pay-options-empty
        @connectOtherWallet=${this.onConnectOtherWallet.bind(this)}
      ></w3m-pay-options-empty>`;let b={disabled:this.isFetchingQuote};return c.c`<w3m-pay-options
      class=${(0,au.f)(b)}
      .options=${a}
      .selectedPaymentAsset=${(0,e.f)(this.selectedPaymentAsset)}
      .onSelect=${this.onSelectedPaymentAssetChanged.bind(this)}
    ></w3m-pay-options>`}amountWithFeeTemplate(){return this.isFetchingQuote||!this.selectedPaymentAsset||this.quoteError?c.c`<w3m-pay-fees-skeleton></w3m-pay-fees-skeleton>`:c.c`<w3m-pay-fees></w3m-pay-fees>`}paymentActionsTemplate(){let a=this.isFetchingQuote||this.isFetchingTokenBalances,b=this.isFetchingQuote||this.isFetchingTokenBalances||!this.selectedPaymentAsset||!!this.quoteError,d=x.f.formatNumber(this.quote?.origin.amount??0,{decimals:this.quote?.origin.currency.metadata.decimals??0}).toString();return this.selectedExchange?a||b?c.c`
          <wui-shimmer width="100%" height="48px" variant="light" ?rounded=${!0}></wui-shimmer>
        `:c.c`<wui-button
        size="lg"
        fullWidth
        variant="accent-secondary"
        @click=${this.onPayWithExchange.bind(this)}
      >
        ${`Continue in ${this.selectedExchange.name}`}

        <wui-icon name="arrowRight" color="inherit" size="sm" slot="iconRight"></wui-icon>
      </wui-button>`:c.c`
      <wui-flex alignItems="center" justifyContent="space-between">
        <wui-flex flexDirection="column" gap="1">
          <wui-text variant="md-regular" color="secondary">Order Total</wui-text>

          ${a||b?c.c`<wui-shimmer width="58px" height="32px" variant="light"></wui-shimmer>`:c.c`<wui-flex alignItems="center" gap="01">
                <wui-text variant="h4-regular" color="primary">${aj(d)}</wui-text>

                <wui-text variant="lg-regular" color="secondary">
                  ${this.quote?.origin.currency.metadata.symbol||"Unknown"}
                </wui-text>
              </wui-flex>`}
        </wui-flex>

        ${this.actionButtonTemplate({isLoading:a,isDisabled:b})}
      </wui-flex>
    `}actionButtonTemplate(a){let b=$(this.quote),{isLoading:d,isDisabled:e}=a,f="Pay";return b.length>1&&0===this.completedTransactionsCount&&(f="Approve"),c.c`
      <wui-button
        size="lg"
        variant="accent-primary"
        ?loading=${d||this.isPaymentInProgress}
        ?disabled=${e||this.isPaymentInProgress}
        @click=${()=>{b.length>0?this.onSendTransactions():this.onTransfer()}}
      >
        ${f}
        ${d?null:c.c`<wui-icon
              name="arrowRight"
              color="inherit"
              size="sm"
              slot="iconRight"
            ></wui-icon>`}
      </wui-button>
    `}getPaymentAssetFromTokenBalances(){return this.namespace?(this.tokenBalances[this.namespace]??[]).map(a=>{try{return function(a){let b=g.f.getAllRequestedCaipNetworks().find(b=>b.caipNetworkId===a.chainId),c=a.address;if(!b)throw Error(`Target network not found for balance chainId "${a.chainId}"`);if(C.f.isLowerCaseMatch(a.symbol,b.nativeCurrency.symbol))c="native";else if(z.f.isCaipAddress(c)){let{address:a}=y.f.parseCaipAddress(c);c=a}else if(!c)throw Error(`Balance address not found for balance symbol "${a.symbol}"`);return{network:b.caipNetworkId,asset:c,metadata:{name:a.name,symbol:a.symbol,decimals:Number(a.quantity.decimals),logoURI:a.iconUrl},amount:a.quantity.numeric}}(a)}catch(a){return null}}).filter(a=>!!a).filter(a=>{let{chainId:b}=y.f.parseCaipNetworkId(a.network),{chainId:c}=y.f.parseCaipNetworkId(this.paymentAsset.network);return!!C.f.isLowerCaseMatch(a.asset,this.paymentAsset.asset)||!this.selectedExchange||!C.f.isLowerCaseMatch(b.toString(),c.toString())}):[]}onTokenBalancesChanged(a){this.tokenBalances=a;let[b]=this.getPaymentAssetFromTokenBalances();b&&ap.setSelectedPaymentAsset(b)}async onConnectOtherWallet(){await i.f.connect(),await j.f.open({view:"PayQuote"})}onAccountStateChanged(a){let{address:b}=this.caipAddress?y.f.parseCaipAddress(this.caipAddress):{};if(this.caipAddress=a?.caipAddress,this.profileName=a?.profileName??null,b){let{address:a}=this.caipAddress?y.f.parseCaipAddress(this.caipAddress):{};a?C.f.isLowerCaseMatch(a,b)||(this.resetAssetsState(),this.resetQuoteState(),this.fetchTokens()):j.f.close()}}onSelectedPaymentAssetChanged(a){this.isFetchingQuote||ap.setSelectedPaymentAsset(a)}async onTransfer(){let a=Z(this.quote);if(a){if(!C.f.isLowerCaseMatch(this.selectedPaymentAsset?.asset,a.deposit.currency))throw Error("Quote asset is not the same as the selected payment asset");let b=this.selectedPaymentAsset?.amount??"0",c=x.f.formatNumber(a.deposit.amount,{decimals:this.selectedPaymentAsset?.metadata.decimals??0}).toString();if(!x.f.bigNumber(b).gte(c))return void l.f.showError("Insufficient funds");if(this.quote&&this.selectedPaymentAsset&&this.caipAddress&&this.namespace){let{address:b}=y.f.parseCaipAddress(this.caipAddress);await ap.onTransfer({chainNamespace:this.namespace,fromAddress:b,toAddress:a.deposit.receiver,amount:c,paymentAsset:this.selectedPaymentAsset}),ap.setRequestId(a.requestId),k.f.push("PayLoading")}}}async onSendTransactions(){let a=this.selectedPaymentAsset?.amount??"0",b=x.f.formatNumber(this.quote?.origin.amount??0,{decimals:this.selectedPaymentAsset?.metadata.decimals??0}).toString();if(!x.f.bigNumber(a).gte(b))return void l.f.showError("Insufficient funds");let c=$(this.quote),[d]=$(this.quote,this.completedTransactionsCount);d&&this.namespace&&(await ap.onSendTransaction({namespace:this.namespace,transactionStep:d}),this.completedTransactionsCount+=1,this.completedTransactionsCount===c.length&&(ap.setRequestId(d.requestId),k.f.push("PayLoading")))}onPayWithExchange(){if(this.exchangeUrlForQuote){let a=z.f.returnOpenHref("","popupWindow","scrollbar=yes,width=480,height=720");if(!a)throw Error("Could not create popup window");a.location.href=this.exchangeUrlForQuote;let b=Z(this.quote);b&&ap.setRequestId(b.requestId),ap.initiatePayment(),k.f.push("PayLoading")}}resetAssetsState(){ap.setSelectedPaymentAsset(null)}resetQuoteState(){ap.resetQuoteState()}};async function a4(a){return ap.handleOpenPay(a)}function a5(a,b){return ap.subscribeKey(a,b)}a3.styles=a0,a1([(0,d.f)()],a3.prototype,"profileName",void 0),a1([(0,d.f)()],a3.prototype,"paymentAsset",void 0),a1([(0,d.f)()],a3.prototype,"namespace",void 0),a1([(0,d.f)()],a3.prototype,"caipAddress",void 0),a1([(0,d.f)()],a3.prototype,"amount",void 0),a1([(0,d.f)()],a3.prototype,"recipient",void 0),a1([(0,d.f)()],a3.prototype,"activeConnectorIds",void 0),a1([(0,d.f)()],a3.prototype,"selectedPaymentAsset",void 0),a1([(0,d.f)()],a3.prototype,"selectedExchange",void 0),a1([(0,d.f)()],a3.prototype,"isFetchingQuote",void 0),a1([(0,d.f)()],a3.prototype,"quoteError",void 0),a1([(0,d.f)()],a3.prototype,"quote",void 0),a1([(0,d.f)()],a3.prototype,"isFetchingTokenBalances",void 0),a1([(0,d.f)()],a3.prototype,"tokenBalances",void 0),a1([(0,d.f)()],a3.prototype,"isPaymentInProgress",void 0),a1([(0,d.f)()],a3.prototype,"exchangeUrlForQuote",void 0),a1([(0,d.f)()],a3.prototype,"completedTransactionsCount",void 0),a3=a1([(0,m.f)("w3m-pay-quote-view")],a3),a.s(["W3mPayQuoteView",0,a3],662703),a.s(["A",0,function(){return ap.state.error},"G",0,function(){return ap.state.isPaymentInProgress},"M",0,function(){return ap.getExchanges()},"V",0,a4,"Z",0,function(){return ap.state.currentPayment?.result},"v",0,async function(a,b=3e5){if(b<=0)throw new S(D,"Timeout must be greater than 0");try{await a4(a)}catch(a){if(a instanceof S)throw a;throw new S(H,a.message)}return new Promise((a,c)=>{var d;let e=!1,f=setTimeout(()=>{e||(e=!0,h(),c(new S(J,"Payment timeout")))},b);function g(){if(e)return;let b=ap.state.currentPayment,c=ap.state.error,d=ap.state.isPaymentInProgress;if(b?.status==="SUCCESS"){e=!0,h(),clearTimeout(f),a({success:!0,result:b.result});return}if(b?.status==="FAILED"){e=!0,h(),clearTimeout(f),a({success:!1,error:c||"Payment failed"});return}!c||d||b||(e=!0,h(),clearTimeout(f),a({success:!1,error:c}))}let h=(d=[a5("currentPayment",g),a5("error",g),a5("isPaymentInProgress",g)],()=>{d.forEach(a=>{try{a()}catch{}})});g()})}],972122),a.s([],854712)}]);