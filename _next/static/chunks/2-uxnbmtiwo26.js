(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,47755,a=>{var b=a.i(365801),c=a.i(742710),d=a.i(675457),e=a.i(401564),f=a.i(979484),g=a.i(518887),h=a.i(564126),i=a.i(360334),j=a.i(227302),k=a.i(664717);let l={getGasPriceInEther:(a,b)=>Number(b*a)/1e18,getGasPriceInUSD(a,b,c){let e=l.getGasPriceInEther(b,c);return d.f.bigNumber(a).times(e).toNumber()},getPriceImpact({sourceTokenAmount:a,sourceTokenPriceInUSD:b,toTokenPriceInUSD:c,toTokenAmount:e}){let f=d.f.bigNumber(a).times(b),g=d.f.bigNumber(e).times(c);return f.minus(g).div(f).times(100).toNumber()},getMaxSlippage(a,b){let c=d.f.bigNumber(a).div(100);return d.f.multiply(b,c).toNumber()},getProviderFee:(a,b=.0085)=>d.f.bigNumber(a).times(b).toString(),isInsufficientNetworkTokenForGas:(a,b)=>!!d.f.bigNumber(a).eq(0)||d.f.bigNumber(d.f.bigNumber(b||"0")).gt(a),isInsufficientSourceTokenForSwap(a,b,c){let e=c?.find(a=>a.address===b)?.quantity?.numeric;return d.f.bigNumber(e||"0").lt(a)}};var m=a.i(592279),n=a.i(851887),o=a.i(24742),p=a.i(960398),q=a.i(971080),r=a.i(149454),s=a.i(653157),t=a.i(221728),u=a.i(811424);let v={initializing:!1,initialized:!1,loadingPrices:!1,loadingQuote:!1,loadingApprovalTransaction:!1,loadingBuildTransaction:!1,loadingTransaction:!1,switchingTokens:!1,fetchError:!1,approvalTransaction:void 0,swapTransaction:void 0,transactionError:void 0,sourceToken:void 0,sourceTokenAmount:"",sourceTokenPriceInUSD:0,toToken:void 0,toTokenAmount:"",toTokenPriceInUSD:0,networkPrice:"0",networkBalanceInUSD:"0",networkTokenSymbol:"",inputError:void 0,slippage:i.W.CONVERT_SLIPPAGE_TOLERANCE,tokens:void 0,popularTokens:void 0,suggestedTokens:void 0,foundTokens:void 0,myTokensWithBalance:void 0,tokensPriceMap:{},gasFee:"0",gasPriceInUSD:0,priceImpact:void 0,maxSlippage:void 0,providerFee:void 0},w=(0,b.s)({...v}),x={state:w,subscribe:a=>(0,b.i)(w,()=>a(w)),subscribeKey:(a,b)=>(0,c.T)(w,a,b),getParams(){let a=p.f.state.activeChain,b=p.f.getAccountData(a)?.caipAddress??p.f.state.activeCaipAddress,c=j.f.getPlainAddress(b),f=(0,h.f)(),g=r.f.getConnectorId(p.f.state.activeChain);if(!c)throw Error("No address found to swap the tokens from.");let i=!w.toToken?.address||!w.toToken?.decimals,k=!w.sourceToken?.address||!w.sourceToken?.decimals||!d.f.bigNumber(w.sourceTokenAmount).gt(0),l=!w.sourceTokenAmount;return{networkAddress:f,fromAddress:c,fromCaipAddress:b,sourceTokenAddress:w.sourceToken?.address,toTokenAddress:w.toToken?.address,toTokenAmount:w.toTokenAmount,toTokenDecimals:w.toToken?.decimals,sourceTokenAmount:w.sourceTokenAmount,sourceTokenDecimals:w.sourceToken?.decimals,invalidToToken:i,invalidSourceToken:k,invalidSourceTokenAmount:l,availableToSwap:b&&!i&&!k&&!l,isAuthConnector:g===e.f.CONNECTOR_ID.AUTH}},async setSourceToken(a){if(!a){w.sourceToken=a,w.sourceTokenAmount="",w.sourceTokenPriceInUSD=0;return}w.sourceToken=a,await y.setTokenPrice(a.address,"sourceToken")},setSourceTokenAmount(a){w.sourceTokenAmount=a},async setToToken(a){if(!a){w.toToken=a,w.toTokenAmount="",w.toTokenPriceInUSD=0;return}w.toToken=a,await y.setTokenPrice(a.address,"toToken")},setToTokenAmount(a){w.toTokenAmount=a?d.f.toFixed(a,6):""},async setTokenPrice(a,b){let c=w.tokensPriceMap[a]||0;c||(w.loadingPrices=!0,c=await y.getAddressPrice(a)),"sourceToken"===b?w.sourceTokenPriceInUSD=c:"toToken"===b&&(w.toTokenPriceInUSD=c),w.loadingPrices&&(w.loadingPrices=!1),y.getParams().availableToSwap&&!w.switchingTokens&&y.swapTokens()},async switchTokens(){if(!w.initializing&&w.initialized&&!w.switchingTokens){w.switchingTokens=!0;try{let a=w.toToken?{...w.toToken}:void 0,b=w.sourceToken?{...w.sourceToken}:void 0,c=a&&""===w.toTokenAmount?"1":w.toTokenAmount;y.setSourceTokenAmount(c),y.setToTokenAmount(""),await y.setSourceToken(a),await y.setToToken(b),w.switchingTokens=!1,y.swapTokens()}catch(a){throw w.switchingTokens=!1,a}}},resetState(){w.myTokensWithBalance=v.myTokensWithBalance,w.tokensPriceMap=v.tokensPriceMap,w.initialized=v.initialized,w.initializing=v.initializing,w.switchingTokens=v.switchingTokens,w.sourceToken=v.sourceToken,w.sourceTokenAmount=v.sourceTokenAmount,w.sourceTokenPriceInUSD=v.sourceTokenPriceInUSD,w.toToken=v.toToken,w.toTokenAmount=v.toTokenAmount,w.toTokenPriceInUSD=v.toTokenPriceInUSD,w.networkPrice=v.networkPrice,w.networkTokenSymbol=v.networkTokenSymbol,w.networkBalanceInUSD=v.networkBalanceInUSD,w.inputError=v.inputError},resetValues(){let{networkAddress:a}=y.getParams(),b=w.tokens?.find(b=>b.address===a);y.setSourceToken(b),y.setToToken(void 0)},getApprovalLoadingState:()=>w.loadingApprovalTransaction,clearError(){w.transactionError=void 0},async initializeState(){if(!w.initializing){if(w.initializing=!0,!w.initialized)try{await y.fetchTokens(),w.initialized=!0}catch(a){w.initialized=!1,u.f.showError("Failed to initialize swap"),t.f.goBack()}w.initializing=!1}},async fetchTokens(){let{networkAddress:a}=y.getParams();await y.getNetworkTokenPrice(),await y.getMyTokensWithBalance();let b=w.myTokensWithBalance?.find(b=>b.address===a);b&&(w.networkTokenSymbol=b.symbol,y.setSourceToken(b),y.setSourceTokenAmount("0"))},async getTokenList(){let a=p.f.state.activeCaipNetwork?.caipNetworkId;if(w.caipNetworkId!==a||!w.tokens)try{w.tokensLoading=!0;let b=await k.f.getTokenList(a);w.tokens=b,w.caipNetworkId=a,w.popularTokens=b.sort((a,b)=>a.symbol<b.symbol?-1:+(a.symbol>b.symbol));let c=(a&&i.W.SUGGESTED_TOKENS_BY_CHAIN?.[a]||[]).map(a=>b.find(b=>b.symbol===a)).filter(a=>!!a),d=(i.W.SWAP_SUGGESTED_TOKENS||[]).map(a=>b.find(b=>b.symbol===a)).filter(a=>!!a).filter(a=>!c.some(b=>b.address===a.address));w.suggestedTokens=[...c,...d]}catch(a){w.tokens=[],w.popularTokens=[],w.suggestedTokens=[]}finally{w.tokensLoading=!1}},async getAddressPrice(a){let b=w.tokensPriceMap[a];if(b)return b;let c=await o.f.fetchTokenPrice({addresses:[a]}),d=c?.fungibles||[],e=[...w.tokens||[],...w.myTokensWithBalance||[]],f=e?.find(b=>b.address===a)?.symbol,g=parseFloat((d.find(a=>a.symbol.toLowerCase()===f?.toLowerCase())?.price||0).toString());return w.tokensPriceMap[a]=g,g},async getNetworkTokenPrice(){let{networkAddress:a}=y.getParams(),b=await o.f.fetchTokenPrice({addresses:[a]}).catch(()=>(u.f.showError("Failed to fetch network token price"),{fungibles:[]})),c=b.fungibles?.[0],d=c?.price.toString()||"0";w.tokensPriceMap[a]=parseFloat(d),w.networkTokenSymbol=c?.symbol||"",w.networkPrice=d},async getMyTokensWithBalance(a){let b=await g.f.getMyTokensWithBalance({forceUpdate:a,caipNetwork:p.f.state.activeCaipNetwork,address:p.f.getAccountData()?.address}),c=k.f.mapBalancesToSwapTokens(b);c&&(await y.getInitialGasPrice(),y.setBalances(c))},setBalances(a){let{networkAddress:b}=y.getParams(),c=p.f.state.activeCaipNetwork;if(!c)return;let e=a.find(a=>a.address===b);a.forEach(a=>{w.tokensPriceMap[a.address]=a.price||0}),w.myTokensWithBalance=a.filter(a=>a.address.startsWith(c.caipNetworkId)),w.networkBalanceInUSD=e?d.f.multiply(e.quantity.numeric,e.price).toString():"0"},async getInitialGasPrice(){let a=await k.f.fetchGasPrice();if(!a)return{gasPrice:null,gasPriceInUSD:null};switch(p.f.state?.activeCaipNetwork?.chainNamespace){case e.f.CHAIN.SOLANA:return w.gasFee=a.standard??"0",w.gasPriceInUSD=d.f.multiply(a.standard,w.networkPrice).div(1e9).toNumber(),{gasPrice:BigInt(w.gasFee),gasPriceInUSD:Number(w.gasPriceInUSD)};case e.f.CHAIN.EVM:default:let b=a.standard??"0",c=BigInt(b),f=BigInt(15e4),g=l.getGasPriceInUSD(w.networkPrice,f,c);return w.gasFee=b,w.gasPriceInUSD=g,{gasPrice:c,gasPriceInUSD:g}}},async swapTokens(){let a=p.f.getAccountData()?.address,b=w.sourceToken,c=w.toToken,e=d.f.bigNumber(w.sourceTokenAmount).gt(0);if(e||y.setToTokenAmount(""),!c||!b||w.loadingPrices||!e||!a)return;w.loadingQuote=!0;let f=d.f.bigNumber(w.sourceTokenAmount).times(10**b.decimals).round(0).toFixed(0);try{let e=await o.f.fetchSwapQuote({userAddress:a,from:b.address,to:c.address,gasPrice:w.gasFee,amount:f.toString()});w.loadingQuote=!1;let g=e?.quotes?.[0]?.toAmount;if(!g)return void n.f.open({displayMessage:"Incorrect amount",debugMessage:"Please enter a valid amount"},"error");let h=d.f.bigNumber(g).div(10**c.decimals).toString();y.setToTokenAmount(h),y.hasInsufficientToken(w.sourceTokenAmount,b.address)?w.inputError="Insufficient balance":(w.inputError=void 0,y.setTransactionDetails())}catch(b){let a=await k.f.handleSwapError(b);w.loadingQuote=!1,w.inputError=a||"Insufficient balance"}},async getTransaction(){let{fromCaipAddress:a,availableToSwap:b}=y.getParams(),c=w.sourceToken,d=w.toToken;if(a&&b&&c&&d&&!w.loadingQuote)try{let b;return w.loadingBuildTransaction=!0,b=await k.f.fetchSwapAllowance({userAddress:a,tokenAddress:c.address,sourceTokenAmount:w.sourceTokenAmount,sourceTokenDecimals:c.decimals})?await y.createSwapTransaction():await y.createAllowanceTransaction(),w.loadingBuildTransaction=!1,w.fetchError=!1,b}catch(a){t.f.goBack(),u.f.showError("Failed to check allowance"),w.loadingBuildTransaction=!1,w.approvalTransaction=void 0,w.swapTransaction=void 0,w.fetchError=!0;return}},async createAllowanceTransaction(){let{fromCaipAddress:a,sourceTokenAddress:b,toTokenAddress:c}=y.getParams();if(a&&c){if(!b)throw Error("createAllowanceTransaction - No source token address found.");try{let d=await o.f.generateApproveCalldata({from:b,to:c,userAddress:a}),e=j.f.getPlainAddress(d.tx.from);if(!e)throw Error("SwapController:createAllowanceTransaction - address is required");let f={data:d.tx.data,to:e,gasPrice:BigInt(d.tx.eip155.gasPrice),value:BigInt(d.tx.value),toAmount:w.toTokenAmount};return w.swapTransaction=void 0,w.approvalTransaction={data:f.data,to:f.to,gasPrice:f.gasPrice,value:f.value,toAmount:f.toAmount},{data:f.data,to:f.to,gasPrice:f.gasPrice,value:f.value,toAmount:f.toAmount}}catch(a){t.f.goBack(),u.f.showError("Failed to create approval transaction"),w.approvalTransaction=void 0,w.swapTransaction=void 0,w.fetchError=!0;return}}},async createSwapTransaction(){let{networkAddress:a,fromCaipAddress:b,sourceTokenAmount:c}=y.getParams(),d=w.sourceToken,e=w.toToken;if(!b||!c||!d||!e)return;let f=q.f.parseUnits(c,d.decimals)?.toString();try{let c=d.address===a,g=await o.f.generateSwapCalldata({userAddress:b,from:d.address,to:e.address,amount:f,disableEstimate:!0}),h=BigInt(g.tx.eip155.gas),i=BigInt(g.tx.eip155.gasPrice);if(c&&f){let c=w.myTokensWithBalance?.find(b=>b.address===a);if(c){let a=parseInt(c.quantity.decimals,10),j=q.f.parseUnits(c.quantity.numeric,a)??0n,k=h*i;if(BigInt(f)+k>j){let a=j>k?j-k:0n;a>0n&&(g=await o.f.generateSwapCalldata({userAddress:b,from:d.address,to:e.address,amount:a.toString(),disableEstimate:!0}),f=a.toString(),h=BigInt(g.tx.eip155.gas),i=BigInt(g.tx.eip155.gasPrice))}}}let k=j.f.getPlainAddress(g.tx.to);if(!k)throw Error("SwapController:createSwapTransaction - address is required");let m={data:g.tx.data,to:k,gas:h,gasPrice:i,value:c?BigInt(f??"0"):BigInt("0"),toAmount:w.toTokenAmount};return w.gasPriceInUSD=l.getGasPriceInUSD(w.networkPrice,h,i),w.approvalTransaction=void 0,w.swapTransaction=m,m}catch(a){t.f.goBack(),u.f.showError("Failed to create transaction"),w.approvalTransaction=void 0,w.swapTransaction=void 0,w.fetchError=!0;return}},onEmbeddedWalletApprovalSuccess(){u.f.showLoading("Approve limit increase in your wallet"),t.f.replace("SwapPreview")},async sendTransactionForApproval(a){let{fromAddress:b,isAuthConnector:c}=y.getParams();w.loadingApprovalTransaction=!0,c?t.f.pushTransactionStack({onSuccess:y.onEmbeddedWalletApprovalSuccess}):u.f.showLoading("Approve limit increase in your wallet");try{await q.f.sendTransaction({address:b,to:a.to,data:a.data,value:a.value,chainNamespace:e.f.CHAIN.EVM}),await y.swapTokens(),await y.getTransaction(),w.approvalTransaction=void 0,w.loadingApprovalTransaction=!1}catch(a){w.transactionError=a?.displayMessage,w.loadingApprovalTransaction=!1,u.f.showError(a?.displayMessage||"Transaction error"),s.f.sendEvent({type:"track",event:"SWAP_APPROVAL_ERROR",properties:{message:a?.displayMessage||a?.message||"Unknown",network:p.f.state.activeCaipNetwork?.caipNetworkId||"",swapFromToken:y.state.sourceToken?.symbol||"",swapToToken:y.state.toToken?.symbol||"",swapFromAmount:y.state.sourceTokenAmount||"",swapToAmount:y.state.toTokenAmount||"",isSmartAccount:(0,h.P)(e.f.CHAIN.EVM)===f.P.ACCOUNT_TYPES.SMART_ACCOUNT}})}},async sendTransactionForSwap(a){if(!a)return;let{fromAddress:b,toTokenAmount:c,isAuthConnector:g}=y.getParams();w.loadingTransaction=!0;let i=`Swapping ${w.sourceToken?.symbol} to ${d.f.formatNumberToLocalString(c,3)} ${w.toToken?.symbol}`,j=`Swapped ${w.sourceToken?.symbol} to ${d.f.formatNumberToLocalString(c,3)} ${w.toToken?.symbol}`;g?t.f.pushTransactionStack({onSuccess(){t.f.replace("Account"),u.f.showLoading(i),x.resetState()}}):u.f.showLoading("Confirm transaction in your wallet");try{let c=[w.sourceToken?.address,w.toToken?.address].join(","),d=await q.f.sendTransaction({address:b,to:a.to,data:a.data,value:a.value,chainNamespace:e.f.CHAIN.EVM});return w.loadingTransaction=!1,u.f.showSuccess(j),s.f.sendEvent({type:"track",event:"SWAP_SUCCESS",properties:{network:p.f.state.activeCaipNetwork?.caipNetworkId||"",swapFromToken:y.state.sourceToken?.symbol||"",swapToToken:y.state.toToken?.symbol||"",swapFromAmount:y.state.sourceTokenAmount||"",swapToAmount:y.state.toTokenAmount||"",isSmartAccount:(0,h.P)(e.f.CHAIN.EVM)===f.P.ACCOUNT_TYPES.SMART_ACCOUNT}}),x.resetState(),g||t.f.replace("Account"),x.getMyTokensWithBalance(c),d}catch(a){w.transactionError=a?.displayMessage,w.loadingTransaction=!1,u.f.showError(a?.displayMessage||"Transaction error"),s.f.sendEvent({type:"track",event:"SWAP_ERROR",properties:{message:a?.displayMessage||a?.message||"Unknown",network:p.f.state.activeCaipNetwork?.caipNetworkId||"",swapFromToken:y.state.sourceToken?.symbol||"",swapToToken:y.state.toToken?.symbol||"",swapFromAmount:y.state.sourceTokenAmount||"",swapToAmount:y.state.toTokenAmount||"",isSmartAccount:(0,h.P)(e.f.CHAIN.EVM)===f.P.ACCOUNT_TYPES.SMART_ACCOUNT}});return}},hasInsufficientToken:(a,b)=>l.isInsufficientSourceTokenForSwap(a,b,w.myTokensWithBalance),setTransactionDetails(){let{toTokenAddress:a,toTokenDecimals:b}=y.getParams();a&&b&&(w.gasPriceInUSD=l.getGasPriceInUSD(w.networkPrice,BigInt(w.gasFee),BigInt(15e4)),w.priceImpact=l.getPriceImpact({sourceTokenAmount:w.sourceTokenAmount,sourceTokenPriceInUSD:w.sourceTokenPriceInUSD,toTokenPriceInUSD:w.toTokenPriceInUSD,toTokenAmount:w.toTokenAmount}),w.maxSlippage=l.getMaxSlippage(w.slippage,w.toTokenAmount),w.providerFee=l.getProviderFee(w.sourceTokenAmount))}},y=(0,m.O)(x);a.s(["f",0,y],47755)},538822,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(684326);var e=a.i(765090),f=a.i(162611),g=a.i(459088),h=a.i(112699),i=a.i(645975);let j=f.m`
  :host {
    position: relative;
    display: inline-block;
  }

  :host([data-error='true']) > input {
    color: ${({tokens:a})=>a.core.textError};
  }

  :host([data-error='false']) > input {
    color: ${({tokens:a})=>a.theme.textPrimary};
  }

  input {
    background: transparent;
    height: auto;
    box-sizing: border-box;
    color: ${({tokens:a})=>a.theme.textPrimary};
    font-feature-settings: 'case' on;
    font-size: ${({textSize:a})=>a.h4};
    caret-color: ${({tokens:a})=>a.core.backgroundAccentPrimary};
    line-height: ${({typography:a})=>a["h4-regular-mono"].lineHeight};
    letter-spacing: ${({typography:a})=>a["h4-regular-mono"].letterSpacing};
    -webkit-appearance: none;
    -moz-appearance: textfield;
    padding: 0px;
    font-family: ${({fontFamily:a})=>a.mono};
  }

  :host([data-width-variant='auto']) input {
    width: 100%;
  }

  :host([data-width-variant='fit']) input {
    width: 1ch;
  }

  .wui-input-amount-fit-mirror {
    position: absolute;
    visibility: hidden;
    white-space: pre;
    font-size: var(--local-font-size);
    line-height: 130%;
    letter-spacing: -1.28px;
    font-family: ${({fontFamily:a})=>a.mono};
  }

  .wui-input-amount-fit-width {
    display: inline-block;
    position: relative;
  }

  input::-webkit-outer-spin-button,
  input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  input::placeholder {
    color: ${({tokens:a})=>a.theme.textSecondary};
  }
`;var k=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let l=class extends b.f{constructor(){super(...arguments),this.inputElementRef=(0,e.J)(),this.disabled=!1,this.value="",this.placeholder="0",this.widthVariant="auto",this.maxDecimals=void 0,this.maxIntegers=void 0,this.fontSize="h4",this.error=!1}firstUpdated(){this.resizeInput()}updated(){this.style.setProperty("--local-font-size",f.i.textSize[this.fontSize]),this.resizeInput()}render(){return(this.dataset.widthVariant=this.widthVariant,this.dataset.error=String(this.error),this.inputElementRef?.value&&this.value&&(this.inputElementRef.value.value=this.value),"auto"===this.widthVariant)?this.inputTemplate():c.c`
      <div class="wui-input-amount-fit-width">
        <span class="wui-input-amount-fit-mirror"></span>
        ${this.inputTemplate()}
      </div>
    `}inputTemplate(){return c.c`<input
      ${(0,e.C)(this.inputElementRef)}
      type="text"
      inputmode="decimal"
      pattern="[0-9,.]*"
      placeholder=${this.placeholder}
      ?disabled=${this.disabled}
      autofocus
      value=${this.value??""}
      @input=${this.dispatchInputChangeEvent.bind(this)}
    />`}dispatchInputChangeEvent(){this.inputElementRef.value&&(this.inputElementRef.value.value=h.f.maskInput({value:this.inputElementRef.value.value,decimals:this.maxDecimals,integers:this.maxIntegers}),this.dispatchEvent(new CustomEvent("inputChange",{detail:this.inputElementRef.value.value,bubbles:!0,composed:!0})),this.resizeInput())}resizeInput(){if("fit"===this.widthVariant){let a=this.inputElementRef.value;if(a){let b=a.previousElementSibling;b&&(b.textContent=a.value||"0",a.style.width=`${b.offsetWidth}px`)}}}};l.styles=[g.e,g.j,j],k([(0,d.f)({type:Boolean})],l.prototype,"disabled",void 0),k([(0,d.f)({type:String})],l.prototype,"value",void 0),k([(0,d.f)({type:String})],l.prototype,"placeholder",void 0),k([(0,d.f)({type:String})],l.prototype,"widthVariant",void 0),k([(0,d.f)({type:Number})],l.prototype,"maxDecimals",void 0),k([(0,d.f)({type:Number})],l.prototype,"maxIntegers",void 0),k([(0,d.f)({type:String})],l.prototype,"fontSize",void 0),k([(0,d.f)({type:Boolean})],l.prototype,"error",void 0),l=k([(0,i.f)("wui-input-amount")],l),a.s([],538822)},497521,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(852634),a.i(864380),a.i(864576),a.i(839009),a.i(73944);var e=a.i(459088),f=a.i(645975),g=a.i(162611);let h=g.m`
  button {
    display: block;
    display: flex;
    align-items: center;
    padding: ${({spacing:a})=>a[1]};
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color;
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[32]};
  }

  wui-image {
    border-radius: ${({borderRadius:a})=>a[32]};
  }

  wui-text {
    padding-left: ${({spacing:a})=>a[1]};
    padding-right: ${({spacing:a})=>a[1]};
  }

  .left-icon-container {
    width: 24px;
    height: 24px;
    justify-content: center;
    align-items: center;
  }

  .left-image-container {
    position: relative;
    justify-content: center;
    align-items: center;
  }

  .chain-image {
    position: absolute;
    border: 1px solid ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  /* -- Sizes --------------------------------------------------- */
  button[data-size='lg'] {
    height: 32px;
  }

  button[data-size='md'] {
    height: 28px;
  }

  button[data-size='sm'] {
    height: 24px;
  }

  button[data-size='lg'] .token-image {
    width: 24px;
    height: 24px;
  }

  button[data-size='md'] .token-image {
    width: 20px;
    height: 20px;
  }

  button[data-size='sm'] .token-image {
    width: 16px;
    height: 16px;
  }

  button[data-size='lg'] .left-icon-container {
    width: 24px;
    height: 24px;
  }

  button[data-size='md'] .left-icon-container {
    width: 20px;
    height: 20px;
  }

  button[data-size='sm'] .left-icon-container {
    width: 16px;
    height: 16px;
  }

  button[data-size='lg'] .chain-image {
    width: 12px;
    height: 12px;
    bottom: 2px;
    right: -4px;
  }

  button[data-size='md'] .chain-image {
    width: 10px;
    height: 10px;
    bottom: 2px;
    right: -4px;
  }

  button[data-size='sm'] .chain-image {
    width: 8px;
    height: 8px;
    bottom: 2px;
    right: -3px;
  }

  /* -- Focus states --------------------------------------------------- */
  button:focus-visible:enabled {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    box-shadow: 0 0 0 4px ${({tokens:a})=>a.core.foregroundAccent040};
  }

  /* -- Hover & Active states ----------------------------------------------------------- */
  @media (hover: hover) {
    button:hover:enabled,
    button:active:enabled {
      background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    }
  }

  /* -- Disabled states --------------------------------------------------- */
  button:disabled {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    opacity: 0.5;
  }
`;var i=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let j={lg:"lg-regular",md:"lg-regular",sm:"md-regular"},k={lg:"lg",md:"md",sm:"sm"},l=class extends b.f{constructor(){super(...arguments),this.size="md",this.disabled=!1,this.text="",this.loading=!1}render(){return this.loading?c.c` <wui-flex alignItems="center" gap="01" padding="01">
        <wui-shimmer width="20px" height="20px"></wui-shimmer>
        <wui-shimmer width="32px" height="18px" borderRadius="4xs"></wui-shimmer>
      </wui-flex>`:c.c`
      <button ?disabled=${this.disabled} data-size=${this.size}>
        ${this.imageTemplate()} ${this.textTemplate()}
      </button>
    `}imageTemplate(){if(this.imageSrc&&this.chainImageSrc)return c.c`<wui-flex class="left-image-container">
        <wui-image src=${this.imageSrc} class="token-image"></wui-image>
        <wui-image src=${this.chainImageSrc} class="chain-image"></wui-image>
      </wui-flex>`;if(this.imageSrc)return c.c`<wui-image src=${this.imageSrc} class="token-image"></wui-image>`;let a=k[this.size];return c.c`<wui-flex class="left-icon-container">
      <wui-icon size=${a} name="networkPlaceholder"></wui-icon>
    </wui-flex>`}textTemplate(){let a=j[this.size];return c.c`<wui-text color="primary" variant=${a}
      >${this.text}</wui-text
    >`}};l.styles=[e.e,e.j,h],i([(0,d.f)()],l.prototype,"size",void 0),i([(0,d.f)()],l.prototype,"imageSrc",void 0),i([(0,d.f)()],l.prototype,"chainImageSrc",void 0),i([(0,d.f)({type:Boolean})],l.prototype,"disabled",void 0),i([(0,d.f)()],l.prototype,"text",void 0),i([(0,d.f)({type:Boolean})],l.prototype,"loading",void 0),l=i([(0,f.f)("wui-token-button")],l),a.s([],497521)}]);})()