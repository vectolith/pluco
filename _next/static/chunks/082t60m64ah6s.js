(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,576599,a=>{a.s(["f",0,{URLS:{FAQ:"https://walletconnect.com/faq"}}])},313730,a=>{var b=a.i(365801),c=a.i(742710);let d={convertEVMChainIdToCoinType(a){if(a>=0x80000000)throw Error("Invalid chainId");return(0x80000000|a)>>>0}};var e=a.i(758331),f=a.i(592279),g=a.i(24742),h=a.i(960398),i=a.i(971080),j=a.i(149454),k=a.i(221728);let l=(0,b.s)({suggestions:[],loading:!1}),m=(0,f.O)({state:l,subscribe:a=>(0,b.i)(l,()=>a(l)),subscribeKey:(a,b)=>(0,c.T)(l,a,b),async resolveName(a){try{return await g.f.lookupEnsName(a)}catch(a){throw Error(a?.reasons?.[0]?.description||"Error resolving name")}},async isNameRegistered(a){try{return await g.f.lookupEnsName(a),!0}catch{return!1}},async getSuggestions(a){try{return l.loading=!0,l.suggestions=[],l.suggestions=(await g.f.getEnsNameSuggestions(a)).suggestions||[],l.suggestions}catch(a){throw Error(m.parseEnsApiError(a,"Error fetching name suggestions"))}finally{l.loading=!1}},async getNamesForAddress(a){try{if(!h.f.state.activeCaipNetwork)return[];let b=e.f.getEnsFromCacheForAddress(a);if(b)return b;let c=await g.f.reverseLookupEnsName({address:a});return e.f.updateEnsCache({address:a,ens:c,timestamp:Date.now()}),c}catch(a){throw Error(m.parseEnsApiError(a,"Error fetching names for address"))}},async registerName(a){let b=h.f.state.activeCaipNetwork,c=h.f.getAccountData(b?.chainNamespace)?.address,f=j.f.getAuthConnector();if(!b)throw Error("Network not found");if(!c||!f)throw Error("Address or auth connector not found");l.loading=!0;try{let f=JSON.stringify({name:a,attributes:{},timestamp:Math.floor(Date.now()/1e3)});k.f.pushTransactionStack({onCancel(){k.f.replace("RegisterAccountName")}});let j=await i.f.signMessage(f);l.loading=!1;let m=b.id;if(!m)throw Error("Network not found");let n=d.convertEVMChainIdToCoinType(Number(m));await g.f.registerEnsName({coinType:n,address:c,signature:j,message:f}),h.f.setAccountProp("profileName",a,b.chainNamespace),e.f.updateEnsCache({address:c,ens:[{name:a,registered_at:new Date().toISOString(),updated_at:void 0,addresses:{},attributes:[]}],timestamp:Date.now()}),k.f.replace("RegisterAccountNameSuccess")}catch(c){let b=m.parseEnsApiError(c,`Error registering name ${a}`);throw k.f.replace("RegisterAccountName"),Error(b)}finally{l.loading=!1}},validateName:a=>/^[a-zA-Z0-9-]{4,}$/u.test(a),parseEnsApiError:(a,b)=>a?.reasons?.[0]?.description||b});a.s(["f",0,m],313730)},230121,a=>{var b=a.i(365801),c=a.i(742710),d=a.i(401564),e=a.i(360334),f=a.i(592279),g=a.i(886259),h=a.i(24742),i=a.i(960398);let j={id:"2b92315d-eab7-5bef-84fa-089a131333f5",name:"USD Coin",symbol:"USDC",networks:[{name:"ethereum-mainnet",display_name:"Ethereum",chain_id:"1",contract_address:"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"},{name:"polygon-mainnet",display_name:"Polygon",chain_id:"137",contract_address:"0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174"}]},k={id:"USD",payment_method_limits:[{id:"card",min:"10.00",max:"7500.00"},{id:"ach_bank_account",min:"10.00",max:"25000.00"}]},l={providers:e.F,selectedProvider:null,error:null,purchaseCurrency:j,paymentCurrency:k,purchaseCurrencies:[j],paymentCurrencies:[],quotesLoading:!1},m=(0,b.s)(l),n=(0,f.O)({state:m,subscribe:a=>(0,b.i)(m,()=>a(m)),subscribeKey:(a,b)=>(0,c.T)(m,a,b),async setSelectedProvider(a){if(a&&"meld"===a.name){let b=i.f.state.activeChain,c=b===d.f.CHAIN.SOLANA?"SOL":"USDC",e=b?i.f.state.chains.get(b)?.accountState?.address??"":"",f=await h.f.getOnrampWidgetUrl({destinationCurrencyCode:c,walletAddress:e});m.selectedProvider={...a,url:f}}else m.selectedProvider=a},setOnrampProviders(a){Array.isArray(a)&&a.every(a=>"string"==typeof a)?m.providers=e.F.filter(b=>a.includes(b.name)):m.providers=[]},setPurchaseCurrency(a){m.purchaseCurrency=a},setPaymentCurrency(a){m.paymentCurrency=a},setPurchaseAmount(a){n.state.purchaseAmount=a},setPaymentAmount(a){n.state.paymentAmount=a},async getAvailableCurrencies(){let a=await h.f.getOnrampOptions();m.purchaseCurrencies=a.purchaseCurrencies,m.paymentCurrencies=a.paymentCurrencies,m.paymentCurrency=a.paymentCurrencies[0]||k,m.purchaseCurrency=a.purchaseCurrencies[0]||j,await g.f.fetchCurrencyImages(a.paymentCurrencies.map(a=>a.id)),await g.f.fetchTokenImages(a.purchaseCurrencies.map(a=>a.symbol))},async getQuote(){m.quotesLoading=!0;try{let a=await h.f.getOnrampQuote({purchaseCurrency:m.purchaseCurrency,paymentCurrency:m.paymentCurrency,amount:m.paymentAmount?.toString()||"0",network:m.purchaseCurrency?.symbol});return m.quotesLoading=!1,m.purchaseAmount=Number(a?.purchaseAmount.amount),a}catch(a){return m.error=a.message,m.quotesLoading=!1,null}finally{m.quotesLoading=!1}},resetState(){m.selectedProvider=null,m.error=null,m.purchaseCurrency=j,m.paymentCurrency=k,m.purchaseCurrencies=[j],m.paymentCurrencies=[],m.paymentAmount=void 0,m.purchaseAmount=void 0,m.quotesLoading=!1}});a.s(["f",0,n])},455587,729084,595157,a=>{var b=a.i(365801),c=a.i(742710);let d=(0,b.s)({isLegalCheckboxChecked:!1}),e={state:d,subscribe:a=>(0,b.i)(d,()=>a(d)),subscribeKey:(a,b)=>(0,c.T)(d,a,b),setIsLegalCheckboxChecked(a){d.isLegalCheckboxChecked=a}};a.s(["f",0,e],455587),a.i(812207);var f=a.i(108285),g=a.i(654479);a.i(374576);var h=a.i(56350),i=a.i(82283);a.i(404041);var j=a.i(645975),k=f,l=a.i(120119);a.i(234051);var m=a.i(829389);a.i(684326);var n=a.i(765090);a.i(852634),a.i(839009);var o=a.i(459088),p=a.i(162611);let q=p.m`
  label {
    display: inline-flex;
    align-items: center;
    cursor: pointer;
    user-select: none;
    column-gap: ${({spacing:a})=>a[2]};
  }

  label > input[type='checkbox'] {
    height: 0;
    width: 0;
    opacity: 0;
    position: absolute;
  }

  label > span {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    width: 100%;
    border: 1px solid ${({colors:a})=>a.neutrals400};
    color: ${({colors:a})=>a.white};
    background-color: transparent;
    will-change: border-color, background-color;
  }

  label > span > wui-icon {
    opacity: 0;
    will-change: opacity;
  }

  label > input[type='checkbox']:checked + span > wui-icon {
    color: ${({colors:a})=>a.white};
  }

  label > input[type='checkbox']:not(:checked) > span > wui-icon {
    color: ${({colors:a})=>a.neutrals900};
  }

  label > input[type='checkbox']:checked + span > wui-icon {
    opacity: 1;
  }

  /* -- Sizes --------------------------------------------------- */
  label[data-size='lg'] > span {
    width: 24px;
    height: 24px;
    min-width: 24px;
    min-height: 24px;
    border-radius: ${({borderRadius:a})=>a[10]};
  }

  label[data-size='md'] > span {
    width: 20px;
    height: 20px;
    min-width: 20px;
    min-height: 20px;
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  label[data-size='sm'] > span {
    width: 16px;
    height: 16px;
    min-width: 16px;
    min-height: 16px;
    border-radius: ${({borderRadius:a})=>a[1]};
  }

  /* -- Focus states --------------------------------------------------- */
  label > input[type='checkbox']:focus-visible + span,
  label > input[type='checkbox']:focus + span {
    border: 1px solid ${({tokens:a})=>a.core.borderAccentPrimary};
    box-shadow: 0px 0px 0px 4px rgba(9, 136, 240, 0.2);
  }

  /* -- Checked states --------------------------------------------------- */
  label > input[type='checkbox']:checked + span {
    background-color: ${({tokens:a})=>a.core.iconAccentPrimary};
    border: 1px solid transparent;
  }

  /* -- Hover states --------------------------------------------------- */
  input[type='checkbox']:not(:checked):not(:disabled) + span:hover {
    border: 1px solid ${({colors:a})=>a.neutrals700};
    background-color: ${({colors:a})=>a.neutrals800};
    box-shadow: none;
  }

  input[type='checkbox']:checked:not(:disabled) + span:hover {
    border: 1px solid transparent;
    background-color: ${({colors:a})=>a.accent080};
    box-shadow: none;
  }

  /* -- Disabled state --------------------------------------------------- */
  label > input[type='checkbox']:checked:disabled + span {
    border: 1px solid transparent;
    opacity: 0.3;
  }

  label > input[type='checkbox']:not(:checked):disabled + span {
    border: 1px solid ${({colors:a})=>a.neutrals700};
  }

  label:has(input[type='checkbox']:disabled) {
    cursor: auto;
  }

  label > input[type='checkbox']:disabled + span {
    cursor: not-allowed;
  }
`;var r=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let s={lg:"md",md:"sm",sm:"sm"},t=class extends k.f{constructor(){super(...arguments),this.inputElementRef=(0,n.J)(),this.checked=void 0,this.disabled=!1,this.size="md"}render(){let a=s[this.size];return g.c`
      <label data-size=${this.size}>
        <input
          ${(0,n.C)(this.inputElementRef)}
          ?checked=${(0,m.f)(this.checked)}
          ?disabled=${this.disabled}
          type="checkbox"
          @change=${this.dispatchChangeEvent}
        />
        <span>
          <wui-icon name="checkmarkBold" size=${a}></wui-icon>
        </span>
        <slot></slot>
      </label>
    `}dispatchChangeEvent(){this.dispatchEvent(new CustomEvent("checkboxChange",{detail:this.inputElementRef.value?.checked,bubbles:!0,composed:!0}))}};t.styles=[o.e,q],r([(0,l.f)({type:Boolean})],t.prototype,"checked",void 0),r([(0,l.f)({type:Boolean})],t.prototype,"disabled",void 0),r([(0,l.f)()],t.prototype,"size",void 0),t=r([(0,j.f)("wui-checkbox")],t),a.i(249536);let u=p.m`
  :host {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  wui-checkbox {
    padding: ${({spacing:a})=>a["3"]};
  }
  a {
    text-decoration: none;
    color: ${({tokens:a})=>a.theme.textSecondary};
    font-weight: 500;
  }
`;var v=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let w=class extends f.f{constructor(){super(),this.unsubscribe=[],this.checked=e.state.isLegalCheckboxChecked,this.unsubscribe.push(e.subscribeKey("isLegalCheckboxChecked",a=>{this.checked=a}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let{termsConditionsUrl:a,privacyPolicyUrl:b}=i.f.state,c=i.f.state.features?.legalCheckbox;return(a||b)&&c?g.c`
      <wui-checkbox
        ?checked=${this.checked}
        @checkboxChange=${this.onCheckboxChange.bind(this)}
        data-testid="wui-checkbox"
      >
        <wui-text color="secondary" variant="sm-regular" align="left">
          I agree to our ${this.termsTemplate()} ${this.andTemplate()} ${this.privacyTemplate()}
        </wui-text>
      </wui-checkbox>
    `:null}andTemplate(){let{termsConditionsUrl:a,privacyPolicyUrl:b}=i.f.state;return a&&b?"and":""}termsTemplate(){let{termsConditionsUrl:a}=i.f.state;return a?g.c`<a rel="noreferrer" target="_blank" href=${a}>terms of service</a>`:null}privacyTemplate(){let{privacyPolicyUrl:a}=i.f.state;return a?g.c`<a rel="noreferrer" target="_blank" href=${a}>privacy policy</a>`:null}onCheckboxChange(){e.setIsLegalCheckboxChecked(!this.checked)}};w.styles=[u],v([(0,h.f)()],w.prototype,"checked",void 0),w=v([(0,j.f)("w3m-legal-checkbox")],w),a.s([],729084);var x=f;let y=p.m`
  :host {
    display: block;
    width: 100px;
    height: 100px;
  }

  svg {
    width: 100px;
    height: 100px;
  }

  rect {
    fill: none;
    stroke: ${a=>a.colors.accent100};
    stroke-width: 3px;
    stroke-linecap: round;
    animation: dash 1s linear infinite;
  }

  @keyframes dash {
    to {
      stroke-dashoffset: 0px;
    }
  }
`;var z=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let A=class extends x.f{constructor(){super(...arguments),this.radius=36}render(){return this.svgLoaderTemplate()}svgLoaderTemplate(){let a=this.radius>50?50:this.radius,b=36-a;return g.c`
      <svg viewBox="0 0 110 110" width="110" height="110">
        <rect
          x="2"
          y="2"
          width="106"
          height="106"
          rx=${a}
          stroke-dasharray="${116+b} ${245+b}"
          stroke-dashoffset=${360+1.75*b}
        />
      </svg>
    `}};A.styles=[o.e,y],z([(0,l.f)({type:Number})],A.prototype,"radius",void 0),A=z([(0,j.f)("wui-loading-thumbnail")],A),a.s([],595157)},542904,a=>{var b=a.i(247167);let c={ACCOUNT_TABS:[{label:"Tokens"},{label:"Activity"}],SECURE_SITE_ORIGIN:(void 0!==b.default&&void 0!==b.default.env?b.default.env.NEXT_PUBLIC_SECURE_SITE_ORIGIN:void 0)||"https://secure.walletconnect.org",VIEW_DIRECTION:{Next:"next",Prev:"prev"},ANIMATION_DURATIONS:{HeaderText:120,ModalHeight:150,ViewTransition:150},VIEWS_WITH_LEGAL_FOOTER:["Connect","ConnectWallets","OnRampTokenSelect","OnRampFiatSelect","OnRampProviders"],VIEWS_WITH_DEFAULT_FOOTER:["Networks"]};a.s(["f",0,c])},305840,a=>{var b=a.i(401564),c=a.i(82283),d=a.i(221728),e=a.i(542904);a.s(["f",0,{getTabsByNamespace:a=>a&&a===b.f.CHAIN.EVM?c.f.state.remoteFeatures?.activity===!1?e.f.ACCOUNT_TABS.filter(a=>"Activity"!==a.label):e.f.ACCOUNT_TABS:[],isValidReownName:a=>/^[a-zA-Z0-9]+$/gu.test(a),isValidEmail:a=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/gu.test(a),validateReownName:a=>a.replace(/\^/gu,"").toLowerCase().replace(/[^a-zA-Z0-9]/gu,""),hasFooter(){let a=d.f.state.view;if(e.f.VIEWS_WITH_LEGAL_FOOTER.includes(a)){let{termsConditionsUrl:a,privacyPolicyUrl:b}=c.f.state,d=c.f.state.features?.legalCheckbox;return(!!a||!!b)&&!d}return e.f.VIEWS_WITH_DEFAULT_FOOTER.includes(a)}}])},210380,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(852634),a.i(839009);var e=a.i(459088),f=a.i(645975),g=a.i(162611);let h=g.m`
  button {
    border: none;
    background: transparent;
    height: 20px;
    padding: ${({spacing:a})=>a[2]};
    column-gap: ${({spacing:a})=>a[1]};
    border-radius: ${({borderRadius:a})=>a[1]};
    padding: 0 ${({spacing:a})=>a[1]};
    border-radius: ${({spacing:a})=>a[1]};
  }

  /* -- Variants --------------------------------------------------------- */
  button[data-variant='accent'] {
    color: ${({tokens:a})=>a.core.textAccentPrimary};
  }

  button[data-variant='secondary'] {
    color: ${({tokens:a})=>a.theme.textSecondary};
  }

  /* -- Focus states --------------------------------------------------- */
  button:focus-visible:enabled {
    box-shadow: 0px 0px 0px 4px rgba(9, 136, 240, 0.2);
  }

  button[data-variant='accent']:focus-visible:enabled {
    background-color: ${({tokens:a})=>a.core.foregroundAccent010};
  }

  button[data-variant='secondary']:focus-visible:enabled {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  /* -- Hover & Active states ----------------------------------------------------------- */
  button[data-variant='accent']:hover:enabled {
    background-color: ${({tokens:a})=>a.core.foregroundAccent010};
  }

  button[data-variant='secondary']:hover:enabled {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  button[data-variant='accent']:focus-visible {
    background-color: ${({tokens:a})=>a.core.foregroundAccent010};
  }

  button[data-variant='secondary']:focus-visible {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    box-shadow: 0px 0px 0px 4px rgba(9, 136, 240, 0.2);
  }

  button[disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;var i=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let j={sm:"sm-medium",md:"md-medium"},k={accent:"accent-primary",secondary:"secondary"},l=class extends b.f{constructor(){super(...arguments),this.size="md",this.disabled=!1,this.variant="accent",this.icon=void 0}render(){return c.c`
      <button ?disabled=${this.disabled} data-variant=${this.variant}>
        <slot name="iconLeft"></slot>
        <wui-text
          color=${k[this.variant]}
          variant=${j[this.size]}
        >
          <slot></slot>
        </wui-text>
        ${this.iconTemplate()}
      </button>
    `}iconTemplate(){return this.icon?c.c`<wui-icon name=${this.icon} size="sm"></wui-icon>`:null}};l.styles=[e.e,e.j,h],i([(0,d.f)()],l.prototype,"size",void 0),i([(0,d.f)({type:Boolean})],l.prototype,"disabled",void 0),i([(0,d.f)()],l.prototype,"variant",void 0),i([(0,d.f)()],l.prototype,"icon",void 0),l=i([(0,f.f)("wui-link")],l),a.s([],210380)},421147,a=>{a.i(383227),a.s([])},630352,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(852634),a.i(839009);var e=a.i(459088),f=a.i(645975),g=a.i(162611);let h=g.m`
  :host {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: ${({spacing:a})=>a[1]};
    text-transform: uppercase;
    white-space: nowrap;
  }

  :host([data-variant='accent']) {
    background-color: ${({tokens:a})=>a.core.foregroundAccent010};
    color: ${({tokens:a})=>a.core.textAccentPrimary};
  }

  :host([data-variant='info']) {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    color: ${({tokens:a})=>a.theme.textSecondary};
  }

  :host([data-variant='success']) {
    background-color: ${({tokens:a})=>a.core.backgroundSuccess};
    color: ${({tokens:a})=>a.core.textSuccess};
  }

  :host([data-variant='warning']) {
    background-color: ${({tokens:a})=>a.core.backgroundWarning};
    color: ${({tokens:a})=>a.core.textWarning};
  }

  :host([data-variant='error']) {
    background-color: ${({tokens:a})=>a.core.backgroundError};
    color: ${({tokens:a})=>a.core.textError};
  }

  :host([data-variant='certified']) {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    color: ${({tokens:a})=>a.theme.textSecondary};
  }

  :host([data-size='md']) {
    height: 30px;
    padding: 0 ${({spacing:a})=>a[2]};
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  :host([data-size='sm']) {
    height: 20px;
    padding: 0 ${({spacing:a})=>a[1]};
    border-radius: ${({borderRadius:a})=>a[1]};
  }
`;var i=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let j=class extends b.f{constructor(){super(...arguments),this.variant="accent",this.size="md",this.icon=void 0}render(){this.dataset.variant=this.variant,this.dataset.size=this.size;let a="md"===this.size?"md-medium":"sm-medium",b="md"===this.size?"md":"sm";return c.c`
      ${this.icon?c.c`<wui-icon size=${b} name=${this.icon}></wui-icon>`:null}
      <wui-text
        display="inline"
        data-variant=${this.variant}
        variant=${a}
        color="inherit"
      >
        <slot></slot>
      </wui-text>
    `}};j.styles=[e.e,h],i([(0,d.f)()],j.prototype,"variant",void 0),i([(0,d.f)()],j.prototype,"size",void 0),i([(0,d.f)()],j.prototype,"icon",void 0),j=i([(0,f.f)("wui-tag")],j),a.s([],630352)},868487,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),c.DEFAULT_BASE_URL=void 0,c.DEFAULT_BASE_URL="https://safe-client.safe.global"},860377,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),c.postEndpoint=function(a,b,c){let f=e(a,b,null==c?void 0:c.path,null==c?void 0:c.query);return(0,d.fetchData)(f,"POST",null==c?void 0:c.body,null==c?void 0:c.headers,null==c?void 0:c.credentials)},c.putEndpoint=function(a,b,c){let f=e(a,b,null==c?void 0:c.path,null==c?void 0:c.query);return(0,d.fetchData)(f,"PUT",null==c?void 0:c.body,null==c?void 0:c.headers,null==c?void 0:c.credentials)},c.deleteEndpoint=function(a,b,c){let f=e(a,b,null==c?void 0:c.path,null==c?void 0:c.query);return(0,d.fetchData)(f,"DELETE",null==c?void 0:c.body,null==c?void 0:c.headers,null==c?void 0:c.credentials)},c.getEndpoint=function(a,b,c,f){if(f)return(0,d.getData)(f,void 0,null==c?void 0:c.credentials);let g=e(a,b,null==c?void 0:c.path,null==c?void 0:c.query);return(0,d.getData)(g,null==c?void 0:c.headers,null==c?void 0:c.credentials)};let d=a.r(137969);function e(a,b,c,e){let f=(0,d.insertParams)(b,c),g=(0,d.stringifyQuery)(e);return`${a}${f}${g}`}},673778,(a,b,c)=>{var d=a.e&&a.e.__createBinding||(Object.create?function(a,b,c,d){void 0===d&&(d=c);var e=Object.getOwnPropertyDescriptor(b,c);(!e||("get"in e?!b.__esModule:e.writable||e.configurable))&&(e={enumerable:!0,get:function(){return b[c]}}),Object.defineProperty(a,d,e)}:function(a,b,c,d){void 0===d&&(d=c),a[d]=b[c]}),e=a.e&&a.e.__exportStar||function(a,b){for(var c in a)"default"===c||Object.prototype.hasOwnProperty.call(b,c)||d(b,a,c)};Object.defineProperty(c,"__esModule",{value:!0}),c.setBaseUrl=void 0,c.relayTransaction=function(a,b){return(0,f.postEndpoint)(h,"/v1/chains/{chainId}/relay",{path:{chainId:a},body:b})},c.getRelayCount=function(a,b){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/relay/{address}",{path:{chainId:a,address:b}})},c.getSafeInfo=function(a,b){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{address}",{path:{chainId:a,address:b}})},c.getIncomingTransfers=function(a,b,c,d){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{address}/incoming-transfers/",{path:{chainId:a,address:b},query:c},d)},c.getModuleTransactions=function(a,b,c,d){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{address}/module-transactions/",{path:{chainId:a,address:b},query:c},d)},c.getMultisigTransactions=function(a,b,c,d){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{address}/multisig-transactions/",{path:{chainId:a,address:b},query:c},d)},c.getBalances=function(a,b,c="usd",d={}){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{address}/balances/{currency}",{path:{chainId:a,address:b,currency:c},query:d})},c.getFiatCurrencies=function(){return(0,f.getEndpoint)(h,"/v1/balances/supported-fiat-codes")},c.getOwnedSafes=function(a,b){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/owners/{address}/safes",{path:{chainId:a,address:b}})},c.getAllOwnedSafes=function(a){return(0,f.getEndpoint)(h,"/v1/owners/{address}/safes",{path:{address:a}})},c.getCollectibles=function(a,b,c={}){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{address}/collectibles",{path:{chainId:a,address:b},query:c})},c.getCollectiblesPage=function(a,b,c={},d){return(0,f.getEndpoint)(h,"/v2/chains/{chainId}/safes/{address}/collectibles",{path:{chainId:a,address:b},query:c},d)},c.getTransactionHistory=function(a,b,c={},d){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/transactions/history",{path:{chainId:a,safe_address:b},query:c},d)},c.getTransactionQueue=function(a,b,c={},d){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/transactions/queued",{path:{chainId:a,safe_address:b},query:c},d)},c.getTransactionDetails=function(a,b){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/transactions/{transactionId}",{path:{chainId:a,transactionId:b}})},c.deleteTransaction=function(a,b,c){return(0,f.deleteEndpoint)(h,"/v1/chains/{chainId}/transactions/{safeTxHash}",{path:{chainId:a,safeTxHash:b},body:{signature:c}})},c.postSafeGasEstimation=function(a,b,c){return(0,f.postEndpoint)(h,"/v2/chains/{chainId}/safes/{safe_address}/multisig-transactions/estimations",{path:{chainId:a,safe_address:b},body:c})},c.getNonces=function(a,b){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/nonces",{path:{chainId:a,safe_address:b}})},c.proposeTransaction=function(a,b,c){return(0,f.postEndpoint)(h,"/v1/chains/{chainId}/transactions/{safe_address}/propose",{path:{chainId:a,safe_address:b},body:c})},c.getConfirmationView=function(a,b,c,d,e,g){return(0,f.postEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/views/transaction-confirmation",{path:{chainId:a,safe_address:b},body:{operation:c,data:d,to:e,value:g}})},c.getTxPreview=function(a,b,c,d,e,g){return(0,f.postEndpoint)(h,"/v1/chains/{chainId}/transactions/{safe_address}/preview",{path:{chainId:a,safe_address:b},body:{operation:c,data:d,to:e,value:g}})},c.getChainsConfig=function(a){return(0,f.getEndpoint)(h,"/v1/chains",{query:a})},c.getChainConfig=function(a){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}",{path:{chainId:a}})},c.getSafeApps=function(a,b={}){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safe-apps",{path:{chainId:a},query:b})},c.getMasterCopies=function(a){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/about/master-copies",{path:{chainId:a}})},c.getDecodedData=function(a,b,c,d){return(0,f.postEndpoint)(h,"/v1/chains/{chainId}/data-decoder",{path:{chainId:a},body:{operation:b,data:c,to:d}})},c.getSafeMessages=function(a,b,c){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/messages",{path:{chainId:a,safe_address:b},query:{}},c)},c.getSafeMessage=function(a,b){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/messages/{message_hash}",{path:{chainId:a,message_hash:b}})},c.proposeSafeMessage=function(a,b,c){return(0,f.postEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/messages",{path:{chainId:a,safe_address:b},body:c})},c.confirmSafeMessage=function(a,b,c){return(0,f.postEndpoint)(h,"/v1/chains/{chainId}/messages/{message_hash}/signatures",{path:{chainId:a,message_hash:b},body:c})},c.getDelegates=function(a,b={}){return(0,f.getEndpoint)(h,"/v2/chains/{chainId}/delegates",{path:{chainId:a},query:b})},c.registerDevice=function(a){return(0,f.postEndpoint)(h,"/v1/register/notifications",{body:a})},c.unregisterSafe=function(a,b,c){return(0,f.deleteEndpoint)(h,"/v1/chains/{chainId}/notifications/devices/{uuid}/safes/{safe_address}",{path:{chainId:a,safe_address:b,uuid:c}})},c.unregisterDevice=function(a,b){return(0,f.deleteEndpoint)(h,"/v1/chains/{chainId}/notifications/devices/{uuid}",{path:{chainId:a,uuid:b}})},c.registerEmail=function(a,b,c,d){return(0,f.postEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/emails",{path:{chainId:a,safe_address:b},body:c,headers:d})},c.changeEmail=function(a,b,c,d,e){return(0,f.putEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/emails/{signer}",{path:{chainId:a,safe_address:b,signer:c},body:d,headers:e})},c.resendEmailVerificationCode=function(a,b,c){return(0,f.postEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/emails/{signer}/verify-resend",{path:{chainId:a,safe_address:b,signer:c},body:""})},c.verifyEmail=function(a,b,c,d){return(0,f.putEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/emails/{signer}/verify",{path:{chainId:a,safe_address:b,signer:c},body:d})},c.getRegisteredEmail=function(a,b,c,d){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/emails/{signer}",{path:{chainId:a,safe_address:b,signer:c},headers:d})},c.deleteRegisteredEmail=function(a,b,c,d){return(0,f.deleteEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/emails/{signer}",{path:{chainId:a,safe_address:b,signer:c},headers:d})},c.registerRecoveryModule=function(a,b,c){return(0,f.postEndpoint)(h,"/v1/chains/{chainId}/safes/{safe_address}/recovery",{path:{chainId:a,safe_address:b},body:c})},c.unsubscribeSingle=function(a){return(0,f.deleteEndpoint)(h,"/v1/subscriptions",{query:a})},c.unsubscribeAll=function(a){return(0,f.deleteEndpoint)(h,"/v1/subscriptions/all",{query:a})},c.getSafeOverviews=function(a,b){return(0,f.getEndpoint)(h,"/v1/safes",{query:Object.assign(Object.assign({},b),{safes:a.join(",")})})},c.getContract=function(a,b){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/contracts/{contractAddress}",{path:{chainId:a,contractAddress:b}})},c.getAuthNonce=function(){return(0,f.getEndpoint)(h,"/v1/auth/nonce",{credentials:"include"})},c.verifyAuth=function(a){return(0,f.postEndpoint)(h,"/v1/auth/verify",{body:a,credentials:"include"})},c.createAccount=function(a){return(0,f.postEndpoint)(h,"/v1/accounts",{body:a,credentials:"include"})},c.getAccount=function(a){return(0,f.getEndpoint)(h,"/v1/accounts/{address}",{path:{address:a},credentials:"include"})},c.deleteAccount=function(a){return(0,f.deleteEndpoint)(h,"/v1/accounts/{address}",{path:{address:a},credentials:"include"})},c.getAccountDataTypes=function(){return(0,f.getEndpoint)(h,"/v1/accounts/data-types")},c.getAccountDataSettings=function(a){return(0,f.getEndpoint)(h,"/v1/accounts/{address}/data-settings",{path:{address:a},credentials:"include"})},c.putAccountDataSettings=function(a,b){return(0,f.putEndpoint)(h,"/v1/accounts/{address}/data-settings",{path:{address:a},body:b,credentials:"include"})},c.getIndexingStatus=function(a){return(0,f.getEndpoint)(h,"/v1/chains/{chainId}/about/indexing",{path:{chainId:a}})};let f=a.r(860377),g=a.r(868487);e(a.r(418556),c),e(a.r(652301),c),e(a.r(311669),c),e(a.r(915445),c),e(a.r(291306),c),e(a.r(206834),c),e(a.r(578061),c),e(a.r(52894),c),e(a.r(269861),c),e(a.r(605449),c);let h=g.DEFAULT_BASE_URL;c.setBaseUrl=a=>{h=a}},915445,(a,b,c)=>{var d,e,f,g,h,i;Object.defineProperty(c,"__esModule",{value:!0}),c.FEATURES=c.GAS_PRICE_TYPE=c.RPC_AUTHENTICATION=void 0,(g=d||(c.RPC_AUTHENTICATION=d={})).API_KEY_PATH="API_KEY_PATH",g.NO_AUTHENTICATION="NO_AUTHENTICATION",g.UNKNOWN="UNKNOWN",(h=e||(c.GAS_PRICE_TYPE=e={})).ORACLE="ORACLE",h.FIXED="FIXED",h.FIXED_1559="FIXED1559",h.UNKNOWN="UNKNOWN",(i=f||(c.FEATURES=f={})).ERC721="ERC721",i.SAFE_APPS="SAFE_APPS",i.CONTRACT_INTERACTION="CONTRACT_INTERACTION",i.DOMAIN_LOOKUP="DOMAIN_LOOKUP",i.SPENDING_LIMIT="SPENDING_LIMIT",i.EIP1559="EIP1559",i.SAFE_TX_GAS_OPTIONAL="SAFE_TX_GAS_OPTIONAL",i.TX_SIMULATION="TX_SIMULATION",i.EIP1271="EIP1271"},291306,(a,b,c)=>{var d,e;Object.defineProperty(c,"__esModule",{value:!0}),c.TokenType=void 0,(e=d||(c.TokenType=d={})).ERC20="ERC20",e.ERC721="ERC721",e.NATIVE_TOKEN="NATIVE_TOKEN",e.UNKNOWN="UNKNOWN"},578061,(a,b,c)=>{var d,e,f,g;Object.defineProperty(c,"__esModule",{value:!0}),c.NativeStakingStatus=c.ConfirmationViewTypes=void 0,(f=d||(c.ConfirmationViewTypes=d={})).GENERIC="GENERIC",f.COW_SWAP_ORDER="COW_SWAP_ORDER",f.COW_SWAP_TWAP_ORDER="COW_SWAP_TWAP_ORDER",f.KILN_NATIVE_STAKING_DEPOSIT="KILN_NATIVE_STAKING_DEPOSIT",f.KILN_NATIVE_STAKING_VALIDATORS_EXIT="KILN_NATIVE_STAKING_VALIDATORS_EXIT",f.KILN_NATIVE_STAKING_WITHDRAW="KILN_NATIVE_STAKING_WITHDRAW",(g=e||(c.NativeStakingStatus=e={})).NOT_STAKED="NOT_STAKED",g.ACTIVATING="ACTIVATING",g.DEPOSIT_IN_PROGRESS="DEPOSIT_IN_PROGRESS",g.ACTIVE="ACTIVE",g.EXIT_REQUESTED="EXIT_REQUESTED",g.EXITING="EXITING",g.EXITED="EXITED",g.SLASHED="SLASHED"},206834,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0})},269861,(a,b,c)=>{var d,e;Object.defineProperty(c,"__esModule",{value:!0}),c.DeviceType=void 0,(e=d||(c.DeviceType=d={})).ANDROID="ANDROID",e.IOS="IOS",e.WEB="WEB"},605449,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0})},652301,(a,b,c)=>{var d,e,f,g,h;Object.defineProperty(c,"__esModule",{value:!0}),c.SafeAppSocialPlatforms=c.SafeAppFeatures=c.SafeAppAccessPolicyTypes=void 0,(g=d||(c.SafeAppAccessPolicyTypes=d={})).NoRestrictions="NO_RESTRICTIONS",g.DomainAllowlist="DOMAIN_ALLOWLIST",(e||(c.SafeAppFeatures=e={})).BATCHED_TRANSACTIONS="BATCHED_TRANSACTIONS",(h=f||(c.SafeAppSocialPlatforms=f={})).TWITTER="TWITTER",h.GITHUB="GITHUB",h.DISCORD="DISCORD",h.TELEGRAM="TELEGRAM"},418556,(a,b,c)=>{var d,e;Object.defineProperty(c,"__esModule",{value:!0}),c.ImplementationVersionState=void 0,(e=d||(c.ImplementationVersionState=d={})).UP_TO_DATE="UP_TO_DATE",e.OUTDATED="OUTDATED",e.UNKNOWN="UNKNOWN"},52894,(a,b,c)=>{var d,e,f,g;Object.defineProperty(c,"__esModule",{value:!0}),c.SafeMessageStatus=c.SafeMessageListItemType=void 0,(f=d||(c.SafeMessageListItemType=d={})).DATE_LABEL="DATE_LABEL",f.MESSAGE="MESSAGE",(g=e||(c.SafeMessageStatus=e={})).NEEDS_CONFIRMATION="NEEDS_CONFIRMATION",g.CONFIRMED="CONFIRMED"},311669,(a,b,c)=>{var d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,A;Object.defineProperty(c,"__esModule",{value:!0}),c.LabelValue=c.StartTimeValue=c.DurationType=c.DetailedExecutionInfoType=c.TransactionListItemType=c.ConflictType=c.TransactionInfoType=c.SettingsInfoType=c.TransactionTokenType=c.TransferDirection=c.TransactionStatus=c.Operation=void 0,(p=d||(c.Operation=d={}))[p.CALL=0]="CALL",p[p.DELEGATE=1]="DELEGATE",(q=e||(c.TransactionStatus=e={})).AWAITING_CONFIRMATIONS="AWAITING_CONFIRMATIONS",q.AWAITING_EXECUTION="AWAITING_EXECUTION",q.CANCELLED="CANCELLED",q.FAILED="FAILED",q.SUCCESS="SUCCESS",(r=f||(c.TransferDirection=f={})).INCOMING="INCOMING",r.OUTGOING="OUTGOING",r.UNKNOWN="UNKNOWN",(s=g||(c.TransactionTokenType=g={})).ERC20="ERC20",s.ERC721="ERC721",s.NATIVE_COIN="NATIVE_COIN",(t=h||(c.SettingsInfoType=h={})).SET_FALLBACK_HANDLER="SET_FALLBACK_HANDLER",t.ADD_OWNER="ADD_OWNER",t.REMOVE_OWNER="REMOVE_OWNER",t.SWAP_OWNER="SWAP_OWNER",t.CHANGE_THRESHOLD="CHANGE_THRESHOLD",t.CHANGE_IMPLEMENTATION="CHANGE_IMPLEMENTATION",t.ENABLE_MODULE="ENABLE_MODULE",t.DISABLE_MODULE="DISABLE_MODULE",t.SET_GUARD="SET_GUARD",t.DELETE_GUARD="DELETE_GUARD",(u=i||(c.TransactionInfoType=i={})).TRANSFER="Transfer",u.SETTINGS_CHANGE="SettingsChange",u.CUSTOM="Custom",u.CREATION="Creation",u.SWAP_ORDER="SwapOrder",u.TWAP_ORDER="TwapOrder",u.SWAP_TRANSFER="SwapTransfer",u.NATIVE_STAKING_DEPOSIT="NativeStakingDeposit",u.NATIVE_STAKING_VALIDATORS_EXIT="NativeStakingValidatorsExit",u.NATIVE_STAKING_WITHDRAW="NativeStakingWithdraw",(v=j||(c.ConflictType=j={})).NONE="None",v.HAS_NEXT="HasNext",v.END="End",(w=k||(c.TransactionListItemType=k={})).TRANSACTION="TRANSACTION",w.LABEL="LABEL",w.CONFLICT_HEADER="CONFLICT_HEADER",w.DATE_LABEL="DATE_LABEL",(x=l||(c.DetailedExecutionInfoType=l={})).MULTISIG="MULTISIG",x.MODULE="MODULE",(y=m||(c.DurationType=m={})).AUTO="AUTO",y.LIMIT_DURATION="LIMIT_DURATION",(z=n||(c.StartTimeValue=n={})).AT_MINING_TIME="AT_MINING_TIME",z.AT_EPOCH="AT_EPOCH",(A=o||(c.LabelValue=o={})).Queued="Queued",A.Next="Next"},137969,(a,b,c)=>{var d=a.e&&a.e.__awaiter||function(a,b,c,d){return new(c||(c=Promise))(function(e,f){function g(a){try{i(d.next(a))}catch(a){f(a)}}function h(a){try{i(d.throw(a))}catch(a){f(a)}}function i(a){var b;a.done?e(a.value):((b=a.value)instanceof c?b:new c(function(a){a(b)})).then(g,h)}i((d=d.apply(a,b||[])).next())})};function e(a){return d(this,void 0,void 0,function*(){var b,c;let d;try{d=yield a.json()}catch(a){d={}}if(!a.ok)throw Error("object"==typeof(c=d)&&null!==c&&("code"in c||"statusCode"in c)&&"message"in c?`CGW error - ${null!=(b=d.code)?b:d.statusCode}: ${d.message}`:`CGW error - status ${a.statusText}`);return d})}Object.defineProperty(c,"__esModule",{value:!0}),c.insertParams=function(a,b){return b?Object.keys(b).reduce((a,c)=>{var d;return d=String(b[c]),a.replace(RegExp(`\\{${c}\\}`,"g"),d)},a):a},c.stringifyQuery=function(a){if(!a)return"";let b=new URLSearchParams;Object.keys(a).forEach(c=>{null!=a[c]&&b.append(c,String(a[c]))});let c=b.toString();return c?`?${c}`:""},c.fetchData=function(a,b,c,f,g){return d(this,void 0,void 0,function*(){let d={method:null!=b?b:"POST",headers:Object.assign({"Content-Type":"application/json"},f)};return g&&(d.credentials=g),null!=c&&(d.body="string"==typeof c?c:JSON.stringify(c)),e((yield fetch(a,d)))})},c.getData=function(a,b,c){return d(this,void 0,void 0,function*(){let d={method:"GET"};return b&&(d.headers=Object.assign(Object.assign({},b),{"Content-Type":"application/json"})),c&&(d.credentials=c),e((yield fetch(a,d)))})}},373095,a=>{var b=a.i(390061),c=a.i(407120);class d extends c.H{#a;#b;constructor(a,c,d){let e=Object.assign({},null!=d?d:{},{batchMaxCount:1});(0,b.y)(a&&a.request,"invalid EIP-1193 provider","ethereum",a),super(c,e),this.#b=null,d&&d.providerInfo&&(this.#b=d.providerInfo),this.#a=async(b,c)=>{let d={method:b,params:c};this.emit("debug",{action:"sendEip1193Request",payload:d});try{let b=await a.request(d);return this.emit("debug",{action:"receiveEip1193Result",result:b}),b}catch(b){let a=Error(b.message);throw a.code=b.code,a.data=b.data,a.payload=d,this.emit("debug",{action:"receiveEip1193Error",error:a}),a}}}get providerInfo(){return this.#b}async send(a,b){return await this._start(),await super.send(a,b)}async _send(a){(0,b.y)(!Array.isArray(a),"EIP-1193 does not support batch request","payload",a);try{let b=await this.#a(a.method,a.params||[]);return[{id:a.id,result:b}]}catch(b){return[{id:a.id,error:{code:b.code,data:b.data,message:b.message}}]}}getRpcError(a,b){switch((b=JSON.parse(JSON.stringify(b))).error.code||-1){case 4001:b.error.message=`ethers-user-denied: ${b.error.message}`;break;case 4200:b.error.message=`ethers-unsupported: ${b.error.message}`}return super.getRpcError(a,b)}async hasSigner(a){null==a&&(a=0);let b=await this.send("eth_accounts",[]);return"number"==typeof a?b.length>a:(a=a.toLowerCase(),0!==b.filter(b=>b.toLowerCase()===a).length)}async getSigner(a){if(null==a&&(a=0),!await this.hasSigner(a))try{await this.#a("eth_requestAccounts",[])}catch(b){let a=b.payload;throw this.getRpcError(a,{id:a.id,error:b})}return await super.getSigner(a)}static async discover(a){if(null==a&&(a={}),a.provider)return new d(a.provider);let c=a.window?a.window:"u">typeof window?window:null;if(null==c)return null;let e=a.anyProvider;if(e&&c.ethereum)return new d(c.ethereum);if(!("addEventListener"in c&&"dispatchEvent"in c&&"removeEventListener"in c))return null;let f=a.timeout?a.timeout:300;return 0===f?null:await new Promise((g,h)=>{let i=[],j=a=>{i.push(a.detail),e&&k()},k=()=>{if(clearTimeout(l),i.length)if(a&&a.filter){let c=a.filter(i.map(a=>Object.assign({},a.info)));if(null==c)g(null);else if(c instanceof d)g(c);else{let a=null;if(c.uuid&&(a=i.filter(a=>c.uuid===a.info.uuid)[0]),a){let{provider:b,info:c}=a;g(new d(b,void 0,{providerInfo:c}))}else h((0,b.p)("filter returned unknown info","UNSUPPORTED_OPERATION",{value:c}))}}else{let{provider:a,info:b}=i[0];g(new d(a,void 0,{providerInfo:b}))}else g(null);c.removeEventListener("eip6963:announceProvider",j)},l=setTimeout(()=>{k()},f);c.addEventListener("eip6963:announceProvider",j),c.dispatchEvent(new Event("eip6963:requestProvider"))})}}a.s(["f",0,d])},394367,a=>{var b=a.i(390061),c=a.i(715882),d=a.i(162743),e=a.i(505989);let f=BigInt(-1),g=BigInt(0),h=BigInt(1),i=BigInt(5),j={},k="0000";for(;k.length<80;)k+=k;function l(a){let b=k;for(;b.length<a;)b+=b;return BigInt("1"+b.substring(0,a))}function m(a,c,e){let f=BigInt(c.width);if(c.signed){let c=h<<f-h;(0,b.n)(null==e||a>=-c&&a<c,"overflow","NUMERIC_FAULT",{operation:e,fault:"overflow",value:a}),a=a>g?(0,d.k)((0,d.n)(a,f),f):-(0,d.k)((0,d.n)(-a,f),f)}else{let c=h<<f;(0,b.n)(null==e||a>=0&&a<c,"overflow","NUMERIC_FAULT",{operation:e,fault:"overflow",value:a}),a=(a%c+c)%c&c-h}return a}function n(a){"number"==typeof a&&(a=`fixed128x${a}`);let c=!0,d=128,e=18;if("string"==typeof a)if("fixed"===a);else if("ufixed"===a)c=!1;else{let f=a.match(/^(u?)fixed([0-9]+)x([0-9]+)$/);(0,b.y)(f,"invalid fixed format","format",a),c="u"!==f[1],d=parseInt(f[2]),e=parseInt(f[3])}else if(a){let f=a,g=(a,c,d)=>null==f[a]?d:((0,b.y)(typeof f[a]===c,"invalid fixed format ("+a+" not "+c+")","format."+a,f[a]),f[a]);c=g("signed","boolean",c),d=g("width","number",d),e=g("decimals","number",e)}(0,b.y)(d%8==0,"invalid FixedNumber width (not byte aligned)","format.width",d),(0,b.y)(e<=80,"invalid FixedNumber decimals (too large)","format.decimals",e);let f=(c?"":"u")+"fixed"+String(d)+"x"+String(e);return{signed:c,width:d,decimals:e,name:f}}class o{format;#a;#b;#c;_value;constructor(a,c,d){(0,b.B)(a,j,"FixedNumber"),this.#b=c,this.#a=d;let h=function(a,b){let c="";a<g&&(c="-",a*=f);let d=a.toString();if(0===b)return c+d;for(;d.length<=b;)d=k+d;let e=d.length-b;for(d=d.substring(0,e)+"."+d.substring(e);"0"===d[0]&&"."!==d[1];)d=d.substring(1);for(;"0"===d[d.length-1]&&"."!==d[d.length-2];)d=d.substring(0,d.length-1);return c+d}(c,d.decimals);(0,e.N)(this,{format:d.name,_value:h}),this.#c=l(d.decimals)}get signed(){return this.#a.signed}get width(){return this.#a.width}get decimals(){return this.#a.decimals}get value(){return this.#b}#d(a){(0,b.y)(this.format===a.format,"incompatible format; use fixedNumber.toFormat","other",a)}#e(a,b){return new o(j,a=m(a,this.#a,b),this.#a)}#f(a,b){return this.#d(a),this.#e(this.#b+a.#b,b)}addUnsafe(a){return this.#f(a)}add(a){return this.#f(a,"add")}#g(a,b){return this.#d(a),this.#e(this.#b-a.#b,b)}subUnsafe(a){return this.#g(a)}sub(a){return this.#g(a,"sub")}#h(a,b){return this.#d(a),this.#e(this.#b*a.#b/this.#c,b)}mulUnsafe(a){return this.#h(a)}mul(a){return this.#h(a,"mul")}mulSignal(a){this.#d(a);let c=this.#b*a.#b;return(0,b.n)(c%this.#c===g,"precision lost during signalling mul","NUMERIC_FAULT",{operation:"mulSignal",fault:"underflow",value:this}),this.#e(c/this.#c,"mulSignal")}#i(a,c){return(0,b.n)(a.#b!==g,"division by zero","NUMERIC_FAULT",{operation:"div",fault:"divide-by-zero",value:this}),this.#d(a),this.#e(this.#b*this.#c/a.#b,c)}divUnsafe(a){return this.#i(a)}div(a){return this.#i(a,"div")}divSignal(a){(0,b.n)(a.#b!==g,"division by zero","NUMERIC_FAULT",{operation:"div",fault:"divide-by-zero",value:this}),this.#d(a);let c=this.#b*this.#c;return(0,b.n)(c%a.#b===g,"precision lost during signalling div","NUMERIC_FAULT",{operation:"divSignal",fault:"underflow",value:this}),this.#e(c/a.#b,"divSignal")}cmp(a){let b=this.value,c=a.value,d=this.decimals-a.decimals;return(d>0?c*=l(d):d<0&&(b*=l(-d)),b<c)?-1:+(b>c)}eq(a){return 0===this.cmp(a)}lt(a){return 0>this.cmp(a)}lte(a){return 0>=this.cmp(a)}gt(a){return this.cmp(a)>0}gte(a){return this.cmp(a)>=0}floor(){let a=this.#b;return this.#b<g&&(a-=this.#c-h),a=this.#b/this.#c*this.#c,this.#e(a,"floor")}ceiling(){let a=this.#b;return this.#b>g&&(a+=this.#c-h),a=this.#b/this.#c*this.#c,this.#e(a,"ceiling")}round(a){if(null==a&&(a=0),a>=this.decimals)return this;let b=this.decimals-a,c=i*l(b-1),d=this.value+c,e=l(b);return m(d=d/e*e,this.#a,"round"),new o(j,d,this.#a)}isZero(){return this.#b===g}isNegative(){return this.#b<g}toString(){return this._value}toUnsafeFloat(){return parseFloat(this.toString())}toFormat(a){return o.fromString(this.toString(),a)}static fromValue(a,c,e){let f=null==c?0:(0,d.x)(c),h=n(e),i=(0,d.j)(a,"value"),k=f-h.decimals;if(k>0){let c=l(k);(0,b.n)(i%c===g,"value loses precision for format","NUMERIC_FAULT",{operation:"fromValue",fault:"underflow",value:a}),i/=c}else k<0&&(i*=l(-k));return m(i,h,"fromValue"),new o(j,i,h)}static fromString(a,c){let d=a.match(/^(-?)([0-9]*)\.?([0-9]*)$/);(0,b.y)(d&&d[2].length+d[3].length>0,"invalid FixedNumber string value","value",a);let e=n(c),f=d[2]||"0",g=d[3]||"";for(;g.length<e.decimals;)g+=k;(0,b.n)(g.substring(e.decimals).match(/^0*$/),"too many decimals for format","NUMERIC_FAULT",{operation:"fromString",fault:"underflow",value:a}),g=g.substring(0,e.decimals);let h=BigInt(d[1]+f+g);return m(h,e,"fromString"),new o(j,h,e)}static fromBytes(a,b){let e=(0,d.l)((0,c.l)(a,"value")),f=n(b);return f.signed&&(e=(0,d.k)(e,f.width)),m(e,f,"fromBytes"),new o(j,e,f)}}let p=["wei","kwei","mwei","gwei","szabo","finney","ether"];function q(a,c){let e=18;if("string"==typeof c){let a=p.indexOf(c);(0,b.y)(a>=0,"invalid unit","unit",c),e=3*a}else null!=c&&(e=(0,d.x)(c,"unit"));return o.fromValue(a,e,{decimals:e,width:512}).toString()}function r(a,c){(0,b.y)("string"==typeof a,"value must be a string","value",a);let e=18;if("string"==typeof c){let a=p.indexOf(c);(0,b.y)(a>=0,"invalid unit","unit",c),e=3*a}else null!=c&&(e=(0,d.x)(c,"unit"));return o.fromString(a,{decimals:e,width:512}).value}a.s(["E",0,function(a){return r(a,18)},"S",0,q,"i",0,function(a){return q(a,18)},"y",0,r],394367)},297197,86479,a=>{var b=a.i(450323),c=a.i(557874),d=a.i(982191),e=a.i(839080);let f={block:{exclude:void 0,format:(a,e)=>{let f=Array.isArray(a.transactions)?a.transactions.map(a=>"string"==typeof a?a:(0,d.F)(a)):void 0,g=(0,c.f)(f?{...a,transactions:[]}:a,e);for(let c=0;f&&c<f.length;c++){let d=f[c],e=a.transactions[c];if("string"!=typeof d){if("0x7d"===d.typeHex){d.type="postExec";continue}"0x7e"===d.typeHex&&(e.mint&&(d.mint=(0,b.K)(e.mint)),d.sourceHash=e.sourceHash,d.type="deposit")}}return{...g,transactions:f,stateRoot:a.stateRoot}},type:"block"},transaction:(0,d.K)({format(a){let c={};return"0x7e"===a.type&&(a.mint&&(c.mint=(0,b.K)(a.mint)),c.sourceHash=a.sourceHash,c.type="deposit"),"0x7d"===a.type&&(c.type="postExec"),c}}),transactionReceipt:(0,e.l)({format(a){let c={};return"0x7e"===a.type?c.type="deposit":"0x7d"===a.type&&(c.type="postExec"),{...c,...a.depositNonce?{depositNonce:(0,b.K)(a.depositNonce)}:{},...a.depositReceiptVersion?{depositReceiptVersion:(0,b.T)(a.depositReceiptVersion)}:{},...void 0!==a.opGasRefund?{opGasRefund:null===a.opGasRefund?null:(0,b.K)(a.opGasRefund)}:{},l1GasPrice:a.l1GasPrice?(0,b.K)(a.l1GasPrice):null,l1GasUsed:a.l1GasUsed?(0,b.K)(a.l1GasUsed):null,l1Fee:a.l1Fee?(0,b.K)(a.l1Fee):null,l1FeeScalar:a.l1FeeScalar?Number(a.l1FeeScalar):null,..."string"==typeof a.l1BlobBaseFee?{l1BlobBaseFee:(0,b.K)(a.l1BlobBaseFee)}:{},..."string"==typeof a.l1BaseFeeScalar?{l1BaseFeeScalar:(0,b.K)(a.l1BaseFeeScalar)}:{},..."string"==typeof a.l1BlobBaseFeeScalar?{l1BlobBaseFeeScalar:(0,b.K)(a.l1BlobBaseFeeScalar)}:{},..."string"==typeof a.operatorFeeScalar?{operatorFeeScalar:(0,b.K)(a.operatorFeeScalar)}:{},..."string"==typeof a.operatorFeeConstant?{operatorFeeConstant:(0,b.K)(a.operatorFeeConstant)}:{},..."string"==typeof a.daFootprintGasScalar?{daFootprintGasScalar:(0,b.K)(a.daFootprintGasScalar)}:{}}}})};var g=a.i(608861),h=a.i(796516),i=a.i(147526),j=a.i(675107),k=a.i(70326),l=a.i(393702),m=a.i(94371),n=a.i(49810),o=a.i(883031),p=a.i(310538),q=a.i(8406),r=a.i(556047),s=a.i(674768),t=a.i(569934),u=a.i(86741),v=a.i(505880),w=a.i(400564),x=a.i(853532),y=a.i(401319),z=a.i(790063);function A(a){let{chainId:b,maxPriorityFeePerGas:c,maxFeePerGas:d,to:e}=a;if(b<=0)throw new v.O({chainId:b});if(e&&!(0,h.f)(e))throw new g.f({address:e});if(d&&d>s.f)throw new x.k({maxFeePerGas:d});if(B(a.gas),B(a.value),"bigint"==typeof c&&"bigint"==typeof d&&c>d)throw new x.M({maxFeePerGas:d,maxPriorityFeePerGas:c})}function B(a){if("bigint"==typeof a&&a>s.f)throw new w.d({max:s.f.toString(),min:"0",size:32,value:a.toString()})}var C=a.i(576213);function D(a){if(!a||0===a.length)return[];let b=[];for(let c=0;c<a.length;c++){let{address:d,storageKeys:e}=a[c];for(let a=0;a<e.length;a++)if(e[a].length-2!=64)throw new l.J({storageKey:e[a]});if(!(0,h.f)(d,{strict:!1}))throw new g.f({address:d});b.push([d,e])}return b}function E(a,b){let c=b??a,{v:d,yParity:e}=c;if(void 0===c.r||void 0===c.s||void 0===d&&void 0===e)return[];let f=(0,q.f)(c.r),g=(0,q.f)(c.s);return["number"==typeof e?e?(0,j.N)(1):"0x":0n===d?"0x":1n===d?(0,j.N)(1):27n===d?"0x":(0,j.N)(1),"0x00"===f?"0x":f,"0x00"===g?"0x":g]}let F={blockTime:2e3,contracts:{gasPriceOracle:{address:"0x420000000000000000000000000000000000000F"},l1Block:{address:"0x4200000000000000000000000000000000000015"},l2CrossDomainMessenger:{address:"0x4200000000000000000000000000000000000007"},l2Erc721Bridge:{address:"0x4200000000000000000000000000000000000014"},l2StandardBridge:{address:"0x4200000000000000000000000000000000000010"},l2ToL1MessagePasser:{address:"0x4200000000000000000000000000000000000016"}},formatters:f,serializers:{transaction:function(a,c){var d,e;let f;if("deposit"===(d=a).type||void 0!==d.sourceHash)return function(a){!function(a){let{from:b,to:c}=a;if(b&&!(0,h.f)(b))throw new g.f({address:b});if(c&&!(0,h.f)(c))throw new g.f({address:c})}(a);let{sourceHash:b,data:c,from:d,gas:e,isSystemTx:f,mint:l,to:m,value:n}=a,o=[b,d,m??"0x",l?(0,j.g)(l):"0x",n?(0,j.g)(n):"0x",e?(0,j.g)(e):"0x",f?"0x1":"0x",c??"0x"];return(0,i.s)(["0x7e",(0,k.f)(o)])}(a);if("postExec"===a.type){return e=a,(0,i.s)(["0x7d",e.data])}return"eip1559"===(f=(0,C.f)(a))?function(a,b){let{chainId:c,gas:d,nonce:e,to:f,value:g,maxFeePerGas:h,maxPriorityFeePerGas:l,accessList:m,data:n}=a;A(a);let o=D(m),p=[(0,j.N)(c),e?(0,j.N)(e):"0x",l?(0,j.N)(l):"0x",h?(0,j.N)(h):"0x",d?(0,j.N)(d):"0x",f??"0x",g?(0,j.N)(g):"0x",n??"0x",o,...E(a,b)];return(0,i.s)(["0x02",(0,k.f)(p)])}(a,c):"eip2930"===f?function(a,b){let{chainId:c,gas:d,data:e,nonce:f,to:l,value:m,accessList:n,gasPrice:o}=a;!function(a){let{chainId:b,maxPriorityFeePerGas:c,gasPrice:d,maxFeePerGas:e,to:f}=a;if(b<=0)throw new v.O({chainId:b});if(f&&!(0,h.f)(f))throw new g.f({address:f});if(c||e)throw new t.f("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");if(d&&d>s.f)throw new x.k({maxFeePerGas:d});B(a.gas),B(a.value)}(a);let p=D(n),q=[(0,j.N)(c),f?(0,j.N)(f):"0x",o?(0,j.N)(o):"0x",d?(0,j.N)(d):"0x",l??"0x",m?(0,j.N)(m):"0x",e??"0x",p,...E(a,b)];return(0,i.s)(["0x01",(0,k.f)(q)])}(a,c):"eip4844"===f?function(a,c){let{chainId:d,gas:e,nonce:f,to:g,value:h,maxFeePerBlobGas:l,maxFeePerGas:q,maxPriorityFeePerGas:s,accessList:t,data:v}=a;!function(a){let{blobVersionedHashes:c}=a;if(c){if(0===c.length)throw new u.h;for(let a of c){let c=(0,y.f)(a),d=(0,b.T)((0,z.M)(a,0,1));if(32!==c)throw new u.S({hash:a,size:c});if(d!==r.f)throw new u.t({hash:a,version:d})}}A(a)}(a);let w=a.blobVersionedHashes,x=a.sidecars;if(a.blobs&&(void 0===w||void 0===x)){let b="string"==typeof a.blobs[0]?a.blobs:a.blobs.map(a=>(0,j.v)(a)),c=a.kzg,d=(0,m.f)({blobs:b,kzg:c});if(void 0===w&&(w=(0,o.f)({commitments:d})),void 0===x){let a=(0,n.f)({blobs:b,commitments:d,kzg:c});x=(0,p.f)({blobs:b,commitments:d,proofs:a})}}let B=D(t),C=[(0,j.N)(d),f?(0,j.N)(f):"0x",s?(0,j.N)(s):"0x",q?(0,j.N)(q):"0x",e?(0,j.N)(e):"0x",g??"0x",h?(0,j.N)(h):"0x",v??"0x",B,l?(0,j.N)(l):"0x",w??[],...E(a,c)],F=[],G=[],H=[];if(x)for(let a=0;a<x.length;a++){let{blob:b,commitment:c,proof:d}=x[a];F.push(b),G.push(c),H.push(d)}return(0,i.s)(["0x03",x?(0,k.f)([C,F,G,H]):(0,k.f)(C)])}(a,c):"eip7702"===f?function(a,b){let{authorizationList:c,chainId:d,gas:e,nonce:f,to:l,value:m,maxFeePerGas:n,maxPriorityFeePerGas:o,accessList:p,data:q}=a;!function(a){let{authorizationList:b}=a;if(b)for(let a of b){let{chainId:b}=a,c=a.address;if(!(0,h.f)(c))throw new g.f({address:c});if(b<0)throw new v.O({chainId:b})}A(a)}(a);let r=D(p),s=function(a){if(!a||0===a.length)return[];let b=[];for(let c of a){let{chainId:a,nonce:d,...e}=c,f=c.address,g=E({},e);g.length>0&&e.yParity&&(g[0]=(0,j.g)(e.yParity)),b.push([a?(0,j.g)(a):"0x",f,d?(0,j.g)(d):"0x",...g])}return b}(c);return(0,i.s)(["0x04",(0,k.f)([(0,j.N)(d),f?(0,j.N)(f):"0x",o?(0,j.N)(o):"0x",n?(0,j.N)(n):"0x",e?(0,j.N)(e):"0x",l??"0x",m?(0,j.N)(m):"0x",q??"0x",r,s,...E(a,b)])])}(a,c):function(a,b){let{chainId:c=0,gas:d,data:e,nonce:f,to:i,value:m,gasPrice:n}=a,o=b??(void 0!==a.r&&void 0!==a.s&&void 0!==a.v?{r:a.r,s:a.s,v:a.v}:void 0);!function(a){let{chainId:b,maxPriorityFeePerGas:c,gasPrice:d,maxFeePerGas:e,to:f}=a;if(f&&!(0,h.f)(f))throw new g.f({address:f});if(void 0!==b&&b<=0)throw new v.O({chainId:b});if(c||e)throw new t.f("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");if(d&&d>s.f)throw new x.k({maxFeePerGas:d});B(a.gas),B(a.value)}(a);let p=[f?(0,j.N)(f):"0x",n?(0,j.N)(n):"0x",d?(0,j.N)(d):"0x",i??"0x",m?(0,j.N)(m):"0x",e??"0x"];if(o){let a=(()=>{if(o.v>=35n)return(o.v-35n)/2n>0?o.v:27n+(35n===o.v?0n:1n);if(c>0)return BigInt(2*c)+BigInt(35n+o.v-27n);let a=27n+(27n===o.v?0n:1n);if(o.v!==a)throw new l.t({v:o.v});return a})(),b=(0,q.f)(o.r),d=(0,q.f)(o.s);p=[...p,(0,j.N)(a),"0x00"===b?"0x":b,"0x00"===d?"0x":d]}else c>0&&(p=[...p,(0,j.N)(c),"0x","0x"]);return(0,k.f)(p)}(a,c)}}};a.s(["f",0,F],86479);let G=(0,a.i(538463).f)({...F,id:8453,name:"Base",blockTime:200,nativeCurrency:{name:"Ether",symbol:"ETH",decimals:18},rpcUrls:{default:{http:["https://mainnet.base.org"]}},blockExplorers:{default:{name:"Basescan",url:"https://basescan.org",apiUrl:"https://api.basescan.org/api"}},contracts:{...F.contracts,disputeGameFactory:{1:{address:"0x43edB88C4B80fDD2AdFF2412A7BebF9dF42cB40e"}},l2OutputOracle:{1:{address:"0x56315b90c40730925ec5485cf004d835058518A0"}},multicall3:{address:"0xca11bde05977b3631167028862be2a173976ca11",blockCreated:5022},portal:{1:{address:"0x49048044D57e1C92A77f79988d21Fa8fAF74E97e",blockCreated:0x10ac19f}},l1StandardBridge:{1:{address:"0x3154Cf16ccdb4C6d922629664174b904d80F2C35",blockCreated:0x10ac19f}}},sourceId:1});a.s(["f",0,G],297197)}]);})()