(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,683026,a=>{"use strict";a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(56350);a.i(234051);var e=a.i(829389),f=a.i(241845),g=a.i(803468),h=a.i(230121),i=a.i(82283),j=a.i(455587);a.i(404041);var k=a.i(645975);a.i(62238),a.i(143053),a.i(249536),a.i(729084);var l=a.i(162611);let m=l.m`
  :host > wui-grid {
    max-height: 360px;
    overflow: auto;
  }

  wui-flex {
    transition: opacity ${({easings:a})=>a["ease-out-power-1"]}
      ${({durations:a})=>a.md};
    will-change: opacity;
  }

  wui-grid::-webkit-scrollbar {
    display: none;
  }

  wui-flex.disabled {
    opacity: 0.3;
    pointer-events: none;
    user-select: none;
  }
`;var n=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let o=class extends b.f{constructor(){super(),this.unsubscribe=[],this.selectedCurrency=h.f.state.paymentCurrency,this.currencies=h.f.state.paymentCurrencies,this.currencyImages=f.f.state.currencyImages,this.checked=j.f.state.isLegalCheckboxChecked,this.unsubscribe.push(h.f.subscribe(a=>{this.selectedCurrency=a.paymentCurrency,this.currencies=a.paymentCurrencies}),f.f.subscribeKey("currencyImages",a=>this.currencyImages=a),j.f.subscribeKey("isLegalCheckboxChecked",a=>{this.checked=a}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let{termsConditionsUrl:a,privacyPolicyUrl:b}=i.f.state,d=i.f.state.features?.legalCheckbox,f=!!(a||b)&&!!d&&!this.checked;return c.c`
      <w3m-legal-checkbox></w3m-legal-checkbox>
      <wui-flex
        flexDirection="column"
        .padding=${["0","3","3","3"]}
        gap="2"
        class=${(0,e.f)(f?"disabled":void 0)}
      >
        ${this.currenciesTemplate(f)}
      </wui-flex>
    `}currenciesTemplate(a=!1){return this.currencies.map(b=>c.c`
        <wui-list-item
          imageSrc=${(0,e.f)(this.currencyImages?.[b.id])}
          @click=${()=>this.selectCurrency(b)}
          variant="image"
          tabIdx=${(0,e.f)(a?-1:void 0)}
        >
          <wui-text variant="md-medium" color="primary">${b.id}</wui-text>
        </wui-list-item>
      `)}selectCurrency(a){a&&(h.f.setPaymentCurrency(a),g.f.close())}};o.styles=m,n([(0,d.f)()],o.prototype,"selectedCurrency",void 0),n([(0,d.f)()],o.prototype,"currencies",void 0),n([(0,d.f)()],o.prototype,"currencyImages",void 0),n([(0,d.f)()],o.prototype,"checked",void 0),o=n([(0,k.f)("w3m-onramp-fiat-select-view")],o),a.s(["W3mOnrampFiatSelectView",0,o],531349);var p=b,q=a.i(960398),r=a.i(227302),s=a.i(653157),t=a.i(221728),u=a.i(564126),v=a.i(979484),w=b,x=a.i(120119),y=a.i(436220);a.i(443452),a.i(869609),a.i(421147),a.i(357650);let z=l.m`
  button {
    padding: ${({spacing:a})=>a["3"]};
    border-radius: ${({borderRadius:a})=>a["4"]};
    border: none;
    outline: none;
    background-color: ${({tokens:a})=>a.core.glass010};
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: ${({spacing:a})=>a["3"]};
    transition: background-color ${({easings:a})=>a["ease-out-power-1"]}
      ${({durations:a})=>a.md};
    will-change: background-color;
    cursor: pointer;
  }

  button:hover {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  .provider-image {
    width: ${({spacing:a})=>a["10"]};
    min-width: ${({spacing:a})=>a["10"]};
    height: ${({spacing:a})=>a["10"]};
    border-radius: calc(
      ${({borderRadius:a})=>a["4"]} - calc(${({spacing:a})=>a["3"]} / 2)
    );
    position: relative;
    overflow: hidden;
  }

  .network-icon {
    width: ${({spacing:a})=>a["3"]};
    height: ${({spacing:a})=>a["3"]};
    border-radius: calc(${({spacing:a})=>a["3"]} / 2);
    overflow: hidden;
    box-shadow:
      0 0 0 3px ${({tokens:a})=>a.theme.foregroundPrimary},
      0 0 0 3px ${({tokens:a})=>a.theme.backgroundPrimary};
    transition: box-shadow ${({easings:a})=>a["ease-out-power-1"]}
      ${({durations:a})=>a.md};
    will-change: box-shadow;
  }

  button:hover .network-icon {
    box-shadow:
      0 0 0 3px ${({tokens:a})=>a.core.glass010},
      0 0 0 3px ${({tokens:a})=>a.theme.backgroundPrimary};
  }
`;var A=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let B=class extends w.f{constructor(){super(...arguments),this.disabled=!1,this.color="inherit",this.label="",this.feeRange="",this.loading=!1,this.onClick=null}render(){return c.c`
      <button ?disabled=${this.disabled} @click=${this.onClick} ontouchstart>
        <wui-visual name=${(0,e.f)(this.name)} class="provider-image"></wui-visual>
        <wui-flex flexDirection="column" gap="01">
          <wui-text variant="md-regular" color="primary">${this.label}</wui-text>
          <wui-flex alignItems="center" justifyContent="flex-start" gap="4">
            <wui-text variant="sm-medium" color="primary">
              <wui-text variant="sm-regular" color="secondary">Fees</wui-text>
              ${this.feeRange}
            </wui-text>
            <wui-flex gap="2">
              <wui-icon name="bank" size="sm" color="default"></wui-icon>
              <wui-icon name="card" size="sm" color="default"></wui-icon>
            </wui-flex>
            ${this.networksTemplate()}
          </wui-flex>
        </wui-flex>
        ${this.loading?c.c`<wui-loading-spinner color="secondary" size="md"></wui-loading-spinner>`:c.c`<wui-icon name="chevronRight" color="default" size="sm"></wui-icon>`}
      </button>
    `}networksTemplate(){let a=q.f.getAllRequestedCaipNetworks(),b=a?.filter(a=>a?.assets?.imageId)?.slice(0,5);return c.c`
      <wui-flex class="networks">
        ${b?.map(a=>c.c`
            <wui-flex class="network-icon">
              <wui-image src=${(0,e.f)(y.f.getNetworkImage(a))}></wui-image>
            </wui-flex>
          `)}
      </wui-flex>
    `}};B.styles=[z],A([(0,x.f)({type:Boolean})],B.prototype,"disabled",void 0),A([(0,x.f)()],B.prototype,"color",void 0),A([(0,x.f)()],B.prototype,"name",void 0),A([(0,x.f)()],B.prototype,"label",void 0),A([(0,x.f)()],B.prototype,"feeRange",void 0),A([(0,x.f)({type:Boolean})],B.prototype,"loading",void 0),A([(0,x.f)()],B.prototype,"onClick",void 0),B=A([(0,k.f)("w3m-onramp-provider-item")],B),a.i(550230);var C=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let D="width=600,height=800,scrollbars=yes",E=class extends p.f{constructor(){super(),this.unsubscribe=[],this.providers=h.f.state.providers,this.unsubscribe.push(h.f.subscribeKey("providers",a=>{this.providers=a}))}render(){return c.c`
      <wui-flex flexDirection="column" .padding=${["0","3","3","3"]} gap="2">
        ${this.onRampProvidersTemplate()}
      </wui-flex>
    `}onRampProvidersTemplate(){return this.providers.filter(a=>a.supportedChains.includes(q.f.state.activeChain??"eip155")).map(a=>c.c`
          <w3m-onramp-provider-item
            label=${a.label}
            name=${a.name}
            feeRange=${a.feeRange}
            @click=${()=>{this.onClickProvider(a)}}
            ?disabled=${!a.url}
            data-testid=${`onramp-provider-${a.name}`}
          ></w3m-onramp-provider-item>
        `)}async onClickProvider(a){let b=r.f.returnOpenHref("","popupWindow",D);t.f.push("BuyInProgress");try{await h.f.setSelectedProvider(a)}catch(a){throw b?.close(),a}let c=h.f.state.selectedProvider?.url||a.url;b?b.location.href=c:r.f.openHref(c,"popupWindow",D),s.f.sendEvent({type:"track",event:"SELECT_BUY_PROVIDER",properties:{provider:a.name,isSmartAccount:(0,u.P)(q.f.state.activeChain)===v.P.ACCOUNT_TYPES.SMART_ACCOUNT}})}};C([(0,d.f)()],E.prototype,"providers",void 0),E=C([(0,k.f)("w3m-onramp-providers-view")],E),a.s(["W3mOnRampProvidersView",0,E],212292);var F=b;a.i(225416);let G=l.m`
  :host > wui-grid {
    max-height: 360px;
    overflow: auto;
  }

  wui-flex {
    transition: opacity ${({easings:a})=>a["ease-out-power-1"]}
      ${({durations:a})=>a.md};
    will-change: opacity;
  }

  wui-grid::-webkit-scrollbar {
    display: none;
  }

  wui-flex.disabled {
    opacity: 0.3;
    pointer-events: none;
    user-select: none;
  }
`;var H=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let I=class extends F.f{constructor(){super(),this.unsubscribe=[],this.selectedCurrency=h.f.state.purchaseCurrencies,this.tokens=h.f.state.purchaseCurrencies,this.tokenImages=f.f.state.tokenImages,this.checked=j.f.state.isLegalCheckboxChecked,this.unsubscribe.push(h.f.subscribe(a=>{this.selectedCurrency=a.purchaseCurrencies,this.tokens=a.purchaseCurrencies}),f.f.subscribeKey("tokenImages",a=>this.tokenImages=a),j.f.subscribeKey("isLegalCheckboxChecked",a=>{this.checked=a}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let{termsConditionsUrl:a,privacyPolicyUrl:b}=i.f.state,d=i.f.state.features?.legalCheckbox,f=!!(a||b)&&!!d&&!this.checked;return c.c`
      <w3m-legal-checkbox></w3m-legal-checkbox>
      <wui-flex
        flexDirection="column"
        .padding=${["0","3","3","3"]}
        gap="2"
        class=${(0,e.f)(f?"disabled":void 0)}
      >
        ${this.currenciesTemplate(f)}
      </wui-flex>
    `}currenciesTemplate(a=!1){return this.tokens.map(b=>c.c`
        <wui-list-item
          imageSrc=${(0,e.f)(this.tokenImages?.[b.symbol])}
          @click=${()=>this.selectToken(b)}
          variant="image"
          tabIdx=${(0,e.f)(a?-1:void 0)}
        >
          <wui-flex gap="1" alignItems="center">
            <wui-text variant="md-medium" color="primary">${b.name}</wui-text>
            <wui-text variant="sm-regular" color="secondary">${b.symbol}</wui-text>
          </wui-flex>
        </wui-list-item>
      `)}selectToken(a){a&&(h.f.setPurchaseCurrency(a),g.f.close())}};I.styles=G,H([(0,d.f)()],I.prototype,"selectedCurrency",void 0),H([(0,d.f)()],I.prototype,"tokens",void 0),H([(0,d.f)()],I.prototype,"tokenImages",void 0),H([(0,d.f)()],I.prototype,"checked",void 0),I=H([(0,k.f)("w3m-onramp-token-select-view")],I),a.s(["W3mOnrampTokensView",0,I],896775);var J=b,K=a.i(971080),L=a.i(811424),M=a.i(639403);a.i(534420),a.i(746650),a.i(210380),a.i(595157);let N=l.m`
  @keyframes shake {
    0% {
      transform: translateX(0);
    }
    25% {
      transform: translateX(3px);
    }
    50% {
      transform: translateX(-3px);
    }
    75% {
      transform: translateX(3px);
    }
    100% {
      transform: translateX(0);
    }
  }

  wui-flex:first-child:not(:only-child) {
    position: relative;
  }

  wui-loading-thumbnail {
    position: absolute;
  }

  wui-visual {
    border-radius: calc(
      ${({borderRadius:a})=>a["1"]} * 9 - ${({borderRadius:a})=>a["3"]}
    );
    position: relative;
    overflow: hidden;
  }

  wui-icon-box {
    position: absolute;
    right: calc(${({spacing:a})=>a["1"]} * -1);
    bottom: calc(${({spacing:a})=>a["1"]} * -1);
    opacity: 0;
    transform: scale(0.5);
    transition:
      opacity ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]},
      transform ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]};
    will-change: opacity, transform;
  }

  wui-text[align='center'] {
    width: 100%;
    padding: 0px ${({spacing:a})=>a["4"]};
  }

  [data-error='true'] wui-icon-box {
    opacity: 1;
    transform: scale(1);
  }

  [data-error='true'] > wui-flex:first-child {
    animation: shake 250ms ${({easings:a})=>a["ease-out-power-2"]} both;
  }

  [data-retry='false'] wui-link {
    display: none;
  }

  [data-retry='true'] wui-link {
    display: block;
    opacity: 1;
  }

  wui-link {
    padding: ${({spacing:a})=>a["01"]} ${({spacing:a})=>a["2"]};
  }
`;var O=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let P=class extends J.f{constructor(){super(),this.unsubscribe=[],this.selectedOnRampProvider=h.f.state.selectedProvider,this.uri=K.f.state.wcUri,this.ready=!1,this.showRetry=!1,this.buffering=!1,this.error=!1,this.isMobile=!1,this.onRetry=void 0,this.unsubscribe.push(h.f.subscribeKey("selectedProvider",a=>{this.selectedOnRampProvider=a}))}disconnectedCallback(){this.intervalId&&clearInterval(this.intervalId)}render(){let a="Continue in external window";this.error?a="Buy failed":this.selectedOnRampProvider&&(a=`Buy in ${this.selectedOnRampProvider?.label}`);let b=this.error?"Buy can be declined from your side or due to and error on the provider app":"We’ll notify you once your Buy is processed";return c.c`
      <wui-flex
        data-error=${(0,e.f)(this.error)}
        data-retry=${this.showRetry}
        flexDirection="column"
        alignItems="center"
        .padding=${["10","5","5","5"]}
        gap="5"
      >
        <wui-flex justifyContent="center" alignItems="center">
          <wui-visual
            name=${(0,e.f)(this.selectedOnRampProvider?.name)}
            size="lg"
            class="provider-image"
          >
          </wui-visual>

          ${this.error?null:this.loaderTemplate()}

          <wui-icon-box
            color="error"
            icon="close"
            size="sm"
            border
            borderColor="wui-color-bg-125"
          ></wui-icon-box>
        </wui-flex>

        <wui-flex
          flexDirection="column"
          alignItems="center"
          gap="2"
          .padding=${["4","0","0","0"]}
        >
          <wui-text variant="md-medium" color=${this.error?"error":"primary"}>
            ${a}
          </wui-text>
          <wui-text align="center" variant="sm-medium" color="secondary">${b}</wui-text>
        </wui-flex>

        ${this.error?this.tryAgainTemplate():null}
      </wui-flex>

      <wui-flex .padding=${["0","5","5","5"]} justifyContent="center">
        <wui-link @click=${this.onCopyUri} color="secondary">
          <wui-icon size="sm" color="default" slot="iconLeft" name="copy"></wui-icon>
          Copy link
        </wui-link>
      </wui-flex>
    `}onTryAgain(){this.selectedOnRampProvider&&(this.error=!1,r.f.openHref(this.selectedOnRampProvider.url,"popupWindow","width=600,height=800,scrollbars=yes"))}tryAgainTemplate(){return this.selectedOnRampProvider?.url?c.c`<wui-button size="md" variant="accent" @click=${this.onTryAgain.bind(this)}>
      <wui-icon color="inherit" slot="iconLeft" name="refresh"></wui-icon>
      Try again
    </wui-button>`:null}loaderTemplate(){let a=M.f.state.themeVariables["--w3m-border-radius-master"],b=a?parseInt(a.replace("px",""),10):4;return c.c`<wui-loading-thumbnail radius=${9*b}></wui-loading-thumbnail>`}onCopyUri(){if(!this.selectedOnRampProvider?.url){L.f.showError("No link found"),t.f.goBack();return}try{r.f.copyToClopboard(this.selectedOnRampProvider.url),L.f.showSuccess("Link copied")}catch{L.f.showError("Failed to copy")}}};P.styles=N,O([(0,d.f)()],P.prototype,"intervalId",void 0),O([(0,d.f)()],P.prototype,"selectedOnRampProvider",void 0),O([(0,d.f)()],P.prototype,"uri",void 0),O([(0,d.f)()],P.prototype,"ready",void 0),O([(0,d.f)()],P.prototype,"showRetry",void 0),O([(0,d.f)()],P.prototype,"buffering",void 0),O([(0,d.f)()],P.prototype,"error",void 0),O([(0,x.f)({type:Boolean})],P.prototype,"isMobile",void 0),O([(0,x.f)()],P.prototype,"onRetry",void 0),P=O([(0,k.f)("w3m-buy-in-progress-view")],P),a.s(["W3mBuyInProgressView",0,P],504364);var Q=b;let R=class extends Q.f{render(){return c.c`
      <wui-flex
        flexDirection="column"
        .padding=${["6","10","5","10"]}
        alignItems="center"
        gap="5"
      >
        <wui-visual name="onrampCard"></wui-visual>
        <wui-flex flexDirection="column" gap="2" alignItems="center">
          <wui-text align="center" variant="md-medium" color="primary">
            Quickly and easily buy digital assets!
          </wui-text>
          <wui-text align="center" variant="sm-regular" color="secondary">
            Simply select your preferred onramp provider and add digital assets to your account
            using your credit card or bank transfer
          </wui-text>
        </wui-flex>
        <wui-button @click=${t.f.goBack}>
          <wui-icon size="sm" color="inherit" name="add" slot="iconLeft"></wui-icon>
          Buy
        </wui-button>
      </wui-flex>
    `}};R=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,k.f)("w3m-what-is-a-buy-view")],R),a.s(["W3mWhatIsABuyView",0,R],840768);var S=b,T=b;a.i(6957);let U=l.m`
  :host {
    width: 100%;
  }

  wui-loading-spinner {
    position: absolute;
    top: 50%;
    right: 20px;
    transform: translateY(-50%);
  }

  .currency-container {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    right: ${({spacing:a})=>a["2"]};
    height: 40px;
    padding: ${({spacing:a})=>a["2"]} ${({spacing:a})=>a["2"]}
      ${({spacing:a})=>a["2"]} ${({spacing:a})=>a["2"]};
    min-width: 95px;
    border-radius: ${({borderRadius:a})=>a.round};
    border: 1px solid ${({tokens:a})=>a.theme.foregroundPrimary};
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    cursor: pointer;
  }

  .currency-container > wui-image {
    height: 24px;
    width: 24px;
    border-radius: 50%;
  }
`;var V=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let W=class extends T.f{constructor(){super(),this.unsubscribe=[],this.type="Token",this.value=0,this.currencies=[],this.selectedCurrency=this.currencies?.[0],this.currencyImages=f.f.state.currencyImages,this.tokenImages=f.f.state.tokenImages,this.unsubscribe.push(h.f.subscribeKey("purchaseCurrency",a=>{a&&"Fiat"!==this.type&&(this.selectedCurrency=this.formatPurchaseCurrency(a))}),h.f.subscribeKey("paymentCurrency",a=>{a&&"Token"!==this.type&&(this.selectedCurrency=this.formatPaymentCurrency(a))}),h.f.subscribe(a=>{"Fiat"===this.type?this.currencies=a.purchaseCurrencies.map(this.formatPurchaseCurrency):this.currencies=a.paymentCurrencies.map(this.formatPaymentCurrency)}),f.f.subscribe(a=>{this.currencyImages={...a.currencyImages},this.tokenImages={...a.tokenImages}}))}firstUpdated(){h.f.getAvailableCurrencies()}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let a=this.selectedCurrency?.symbol||"",b=this.currencyImages[a]||this.tokenImages[a];return c.c`<wui-input-text type="number" size="lg" value=${this.value}>
      ${this.selectedCurrency?c.c` <wui-flex
            class="currency-container"
            justifyContent="space-between"
            alignItems="center"
            gap="1"
            @click=${()=>g.f.open({view:`OnRamp${this.type}Select`})}
          >
            <wui-image src=${(0,e.f)(b)}></wui-image>
            <wui-text color="primary">${this.selectedCurrency.symbol}</wui-text>
          </wui-flex>`:c.c`<wui-loading-spinner></wui-loading-spinner>`}
    </wui-input-text>`}formatPaymentCurrency(a){return{name:a.id,symbol:a.id}}formatPurchaseCurrency(a){return{name:a.name,symbol:a.symbol}}};W.styles=U,V([(0,x.f)({type:String})],W.prototype,"type",void 0),V([(0,x.f)({type:Number})],W.prototype,"value",void 0),V([(0,d.f)()],W.prototype,"currencies",void 0),V([(0,d.f)()],W.prototype,"selectedCurrency",void 0),V([(0,d.f)()],W.prototype,"currencyImages",void 0),V([(0,d.f)()],W.prototype,"tokenImages",void 0),W=V([(0,k.f)("w3m-onramp-input")],W);let X=l.m`
  :host > wui-flex {
    width: 100%;
    max-width: 360px;
  }

  :host > wui-flex > wui-flex {
    border-radius: ${({borderRadius:a})=>a["8"]};
    width: 100%;
  }

  .amounts-container {
    width: 100%;
  }
`;var Y=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let Z={USD:"$",EUR:"€",GBP:"£"},$=[100,250,500,1e3],_=class extends S.f{constructor(){super(),this.unsubscribe=[],this.disabled=!1,this.caipAddress=q.f.state.activeCaipAddress,this.loading=g.f.state.loading,this.paymentCurrency=h.f.state.paymentCurrency,this.paymentAmount=h.f.state.paymentAmount,this.purchaseAmount=h.f.state.purchaseAmount,this.quoteLoading=h.f.state.quotesLoading,this.unsubscribe.push(q.f.subscribeKey("activeCaipAddress",a=>this.caipAddress=a),g.f.subscribeKey("loading",a=>{this.loading=a}),h.f.subscribe(a=>{this.paymentCurrency=a.paymentCurrency,this.paymentAmount=a.paymentAmount,this.purchaseAmount=a.purchaseAmount,this.quoteLoading=a.quotesLoading}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`
      <wui-flex flexDirection="column" justifyContent="center" alignItems="center">
        <wui-flex flexDirection="column" alignItems="center" gap="2">
          <w3m-onramp-input
            type="Fiat"
            @inputChange=${this.onPaymentAmountChange.bind(this)}
            .value=${this.paymentAmount||0}
          ></w3m-onramp-input>
          <w3m-onramp-input
            type="Token"
            .value=${this.purchaseAmount||0}
            .loading=${this.quoteLoading}
          ></w3m-onramp-input>
          <wui-flex justifyContent="space-evenly" class="amounts-container" gap="2">
            ${$.map(a=>c.c`<wui-button
                  variant=${this.paymentAmount===a?"accent-secondary":"neutral-secondary"}
                  size="md"
                  textVariant="md-medium"
                  fullWidth
                  @click=${()=>this.selectPresetAmount(a)}
                  >${`${Z[this.paymentCurrency?.id||"USD"]} ${a}`}</wui-button
                >`)}
          </wui-flex>
          ${this.templateButton()}
        </wui-flex>
      </wui-flex>
    `}templateButton(){return this.caipAddress?c.c`<wui-button
          @click=${this.getQuotes.bind(this)}
          variant="accent-primary"
          fullWidth
          size="lg"
          borderRadius="xs"
        >
          Get quotes
        </wui-button>`:c.c`<wui-button
          @click=${this.openModal.bind(this)}
          variant="accent"
          fullWidth
          size="lg"
          borderRadius="xs"
        >
          Connect wallet
        </wui-button>`}getQuotes(){this.loading||g.f.open({view:"OnRampProviders"})}openModal(){g.f.open({view:"Connect"})}async onPaymentAmountChange(a){h.f.setPaymentAmount(Number(a.detail)),await h.f.getQuote()}async selectPresetAmount(a){h.f.setPaymentAmount(a),await h.f.getQuote()}};_.styles=X,Y([(0,x.f)({type:Boolean})],_.prototype,"disabled",void 0),Y([(0,d.f)()],_.prototype,"caipAddress",void 0),Y([(0,d.f)()],_.prototype,"loading",void 0),Y([(0,d.f)()],_.prototype,"paymentCurrency",void 0),Y([(0,d.f)()],_.prototype,"paymentAmount",void 0),Y([(0,d.f)()],_.prototype,"purchaseAmount",void 0),Y([(0,d.f)()],_.prototype,"quoteLoading",void 0),_=Y([(0,k.f)("w3m-onramp-widget")],_),a.s(["W3mOnrampWidget",0,_],109520),a.i(531349),a.i(212292),a.i(896775),a.i(504364),a.i(840768),a.i(109520),a.s(["W3mBuyInProgressView",0,P,"W3mOnRampProvidersView",0,E,"W3mOnrampFiatSelectView",0,o,"W3mOnrampTokensView",0,I,"W3mOnrampWidget",0,_,"W3mWhatIsABuyView",0,R],683026)}]);