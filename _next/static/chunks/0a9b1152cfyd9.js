(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,837116,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(56350);a.i(234051);var e=a.i(829389),f=a.i(436220),g=a.i(960398),h=a.i(971080),i=a.i(849694),j=a.i(221728),k=a.i(811424);a.i(404041);var l=a.i(645975),m=b,n=a.i(120119);a.i(852634),a.i(864380),a.i(839009);var o=a.i(459088),p=a.i(162611);let q=p.m`
  button {
    border: none;
    border-radius: ${({borderRadius:a})=>a["20"]};
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: ${({spacing:a})=>a[1]};
    transition:
      background-color ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      box-shadow ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color, box-shadow;
  }

  /* -- Variants --------------------------------------------------------------- */
  button[data-type='accent'] {
    background-color: ${({tokens:a})=>a.core.backgroundAccentPrimary};
    color: ${({tokens:a})=>a.theme.textPrimary};
  }

  button[data-type='neutral'] {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    color: ${({tokens:a})=>a.theme.textPrimary};
  }

  /* -- Sizes --------------------------------------------------------------- */
  button[data-size='sm'] {
    height: 24px;
  }

  button[data-size='md'] {
    height: 28px;
  }

  button[data-size='lg'] {
    height: 32px;
  }

  button[data-size='sm'] > wui-image,
  button[data-size='sm'] > wui-icon {
    width: 16px;
    height: 16px;
  }

  button[data-size='md'] > wui-image,
  button[data-size='md'] > wui-icon {
    width: 20px;
    height: 20px;
  }

  button[data-size='lg'] > wui-image,
  button[data-size='lg'] > wui-icon {
    width: 24px;
    height: 24px;
  }

  wui-text {
    padding-left: ${({spacing:a})=>a[1]};
    padding-right: ${({spacing:a})=>a[1]};
  }

  wui-image {
    border-radius: ${({borderRadius:a})=>a[3]};
    overflow: hidden;
    user-drag: none;
    user-select: none;
    -moz-user-select: none;
    -webkit-user-drag: none;
    -webkit-user-select: none;
    -ms-user-select: none;
  }

  /* -- States --------------------------------------------------------------- */
  @media (hover: hover) and (pointer: fine) {
    button[data-type='accent']:not(:disabled):hover {
      background-color: ${({tokens:a})=>a.core.foregroundAccent060};
    }

    button[data-type='neutral']:not(:disabled):hover {
      background-color: ${({tokens:a})=>a.theme.foregroundTertiary};
    }
  }

  button[data-type='accent']:not(:disabled):focus-visible,
  button[data-type='accent']:not(:disabled):active {
    box-shadow: 0 0 0 4px ${({tokens:a})=>a.core.foregroundAccent020};
  }

  button[data-type='neutral']:not(:disabled):focus-visible,
  button[data-type='neutral']:not(:disabled):active {
    box-shadow: 0 0 0 4px ${({tokens:a})=>a.core.foregroundAccent020};
  }

  button:disabled {
    opacity: 0.5;
  }
`;var r=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let s={sm:"sm-regular",md:"md-regular",lg:"lg-regular"},t=class extends m.f{constructor(){super(...arguments),this.type="accent",this.size="md",this.imageSrc="",this.disabled=!1,this.leftIcon=void 0,this.rightIcon=void 0,this.text=""}render(){return c.c`
      <button ?disabled=${this.disabled} data-type=${this.type} data-size=${this.size}>
        ${this.imageSrc?c.c`<wui-image src=${this.imageSrc}></wui-image>`:null}
        ${this.leftIcon?c.c`<wui-icon name=${this.leftIcon} color="inherit" size="inherit"></wui-icon>`:null}
        <wui-text variant=${s[this.size]} color="inherit">${this.text}</wui-text>
        ${this.rightIcon?c.c`<wui-icon name=${this.rightIcon} color="inherit" size="inherit"></wui-icon>`:null}
      </button>
    `}};t.styles=[o.e,o.j,q],r([(0,n.f)()],t.prototype,"type",void 0),r([(0,n.f)()],t.prototype,"size",void 0),r([(0,n.f)()],t.prototype,"imageSrc",void 0),r([(0,n.f)({type:Boolean})],t.prototype,"disabled",void 0),r([(0,n.f)()],t.prototype,"leftIcon",void 0),r([(0,n.f)()],t.prototype,"rightIcon",void 0),r([(0,n.f)()],t.prototype,"text",void 0),t=r([(0,l.f)("wui-chip-button")],t),a.i(62238),a.i(907170),a.i(869609),a.i(143053),a.i(780313),a.i(249536);var u=b;a.i(534420),a.i(538822),a.i(210380);var v=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let w=class extends u.f{constructor(){super(...arguments),this.maxDecimals=void 0,this.maxIntegers=void 0}render(){return c.c`
      <wui-flex alignItems="center" gap="1">
        <wui-input-amount
          widthVariant="fit"
          fontSize="h2"
          .maxDecimals=${(0,e.f)(this.maxDecimals)}
          .maxIntegers=${(0,e.f)(this.maxIntegers)}
          .value=${this.amount?String(this.amount):""}
        ></wui-input-amount>
        <wui-text variant="md-regular" color="secondary">USD</wui-text>
      </wui-flex>
    `}};v([(0,n.f)({type:Number})],w.prototype,"amount",void 0),v([(0,n.f)({type:Number})],w.prototype,"maxDecimals",void 0),v([(0,n.f)({type:Number})],w.prototype,"maxIntegers",void 0),w=v([(0,l.f)("w3m-fund-input")],w);let x=p.m`
  .amount-input-container {
    border-radius: ${({borderRadius:a})=>a["6"]};
    border-top-right-radius: 0;
    border-top-left-radius: 0;
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    padding: ${({spacing:a})=>a[1]};
  }

  .container {
    border-radius: 30px;
  }
`;var y=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let z=[10,50,100],A=class extends b.f{constructor(){super(),this.unsubscribe=[],this.network=g.f.state.activeCaipNetwork,this.exchanges=i.f.state.exchanges,this.isLoading=i.f.state.isLoading,this.amount=i.f.state.amount,this.tokenAmount=i.f.state.tokenAmount,this.priceLoading=i.f.state.priceLoading,this.isPaymentInProgress=i.f.state.isPaymentInProgress,this.currentPayment=i.f.state.currentPayment,this.paymentId=i.f.state.paymentId,this.paymentAsset=i.f.state.paymentAsset,this.unsubscribe.push(g.f.subscribeKey("activeCaipNetwork",a=>{this.network=a,this.setDefaultPaymentAsset()}),i.f.subscribe(a=>{this.exchanges=a.exchanges,this.isLoading=a.isLoading,this.amount=a.amount,this.tokenAmount=a.tokenAmount,this.priceLoading=a.priceLoading,this.paymentId=a.paymentId,this.isPaymentInProgress=a.isPaymentInProgress,this.currentPayment=a.currentPayment,this.paymentAsset=a.paymentAsset,a.isPaymentInProgress&&a.currentPayment?.exchangeId&&a.currentPayment?.sessionId&&a.paymentId&&this.handlePaymentInProgress()}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a()),i.f.state.isPaymentInProgress||i.f.reset()}async firstUpdated(){await this.getPaymentAssets(),this.paymentAsset||await this.setDefaultPaymentAsset(),i.f.setAmount(z[0]),await i.f.fetchExchanges()}render(){return c.c`
      <wui-flex flexDirection="column" class="container">
        ${this.amountInputTemplate()} ${this.exchangesTemplate()}
      </wui-flex>
    `}exchangesLoadingTemplate(){return Array.from({length:2}).map(()=>c.c`<wui-shimmer width="100%" height="65px" borderRadius="xxs"></wui-shimmer>`)}_exchangesTemplate(){return this.exchanges.length>0?this.exchanges.map(a=>c.c`<wui-list-item
              @click=${()=>this.onExchangeClick(a)}
              chevron
              variant="image"
              imageSrc=${a.imageUrl}
              ?loading=${this.isLoading}
            >
              <wui-text variant="md-regular" color="primary">
                Deposit from ${a.name}
              </wui-text>
            </wui-list-item>`):c.c`<wui-flex flexDirection="column" alignItems="center" gap="4" padding="4">
          <wui-text variant="lg-medium" align="center" color="primary">
            No exchanges support this asset on this network
          </wui-text>
        </wui-flex>`}exchangesTemplate(){return c.c`<wui-flex
      flexDirection="column"
      gap="2"
      .padding=${["3","3","3","3"]}
      class="exchanges-container"
    >
      ${this.isLoading?this.exchangesLoadingTemplate():this._exchangesTemplate()}
    </wui-flex>`}amountInputTemplate(){return c.c`
      <wui-flex
        flexDirection="column"
        .padding=${["0","3","3","3"]}
        class="amount-input-container"
      >
        <wui-flex
          justifyContent="space-between"
          alignItems="center"
          .margin=${["0","0","6","0"]}
        >
          <wui-text variant="md-medium" color="secondary">Asset</wui-text>
          <wui-token-button
            data-testid="deposit-from-exchange-asset-button"
            flexDirection="row-reverse"
            text=${this.paymentAsset?.metadata.symbol||""}
            imageSrc=${this.paymentAsset?.metadata.iconUrl||""}
            @click=${()=>j.f.push("PayWithExchangeSelectAsset")}
            size="lg"
            .chainImageSrc=${(0,e.f)(f.f.getNetworkImage(this.network))}
          >
          </wui-token-button>
        </wui-flex>
        <wui-flex
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          .margin=${["0","0","4","0"]}
        >
          <w3m-fund-input
            @inputChange=${this.onAmountChange.bind(this)}
            .amount=${this.amount}
            .maxDecimals=${6}
            .maxIntegers=${10}
          >
          </w3m-fund-input>
          ${this.tokenAmountTemplate()}
        </wui-flex>
        <wui-flex justifyContent="center" gap="2">
          ${z.map(a=>c.c`<wui-chip-button
                @click=${()=>i.f.setAmount(a)}
                type="neutral"
                size="lg"
                text=${`$${a}`}
              ></wui-chip-button>`)}
        </wui-flex>
      </wui-flex>
    `}tokenAmountTemplate(){return this.priceLoading?c.c`<wui-shimmer
        width="65px"
        height="20px"
        borderRadius="xxs"
        variant="light"
      ></wui-shimmer>`:c.c`
      <wui-text variant="md-regular" color="secondary">
        ${this.tokenAmount.toFixed(4)} ${this.paymentAsset?.metadata.symbol}
      </wui-text>
    `}async onExchangeClick(a){this.amount?await i.f.handlePayWithExchange(a.id):k.f.showError("Please enter an amount")}handlePaymentInProgress(){let a=g.f.state.activeChain,{redirectView:b="Account"}=j.f.state.data??{};this.isPaymentInProgress&&this.currentPayment?.exchangeId&&this.currentPayment?.sessionId&&this.paymentId&&(i.f.waitUntilComplete({exchangeId:this.currentPayment.exchangeId,sessionId:this.currentPayment.sessionId,paymentId:this.paymentId}).then(b=>{"SUCCESS"===b.status?(k.f.showSuccess("Deposit completed"),i.f.reset(),a&&(g.f.fetchTokenBalance(),h.f.updateBalance(a)),j.f.replace("Transactions")):"FAILED"===b.status&&k.f.showError("Deposit failed")}),k.f.showLoading("Deposit in progress..."),j.f.replace(b))}onAmountChange({detail:a}){i.f.setAmount(a?Number(a):null)}async getPaymentAssets(){this.network&&await i.f.getAssetsForNetwork(this.network.caipNetworkId)}async setDefaultPaymentAsset(){if(this.network){let a=await i.f.getAssetsForNetwork(this.network.caipNetworkId);a[0]&&i.f.setPaymentAsset(a[0])}}};A.styles=x,y([(0,d.f)()],A.prototype,"network",void 0),y([(0,d.f)()],A.prototype,"exchanges",void 0),y([(0,d.f)()],A.prototype,"isLoading",void 0),y([(0,d.f)()],A.prototype,"amount",void 0),y([(0,d.f)()],A.prototype,"tokenAmount",void 0),y([(0,d.f)()],A.prototype,"priceLoading",void 0),y([(0,d.f)()],A.prototype,"isPaymentInProgress",void 0),y([(0,d.f)()],A.prototype,"currentPayment",void 0),y([(0,d.f)()],A.prototype,"paymentId",void 0),y([(0,d.f)()],A.prototype,"paymentAsset",void 0),A=y([(0,l.f)("w3m-deposit-from-exchange-view")],A),a.s(["W3mDepositFromExchangeView",0,A],807189);var B=b,C=a.i(227302);a.i(443452),a.i(746650),a.i(6957),a.i(923838),a.i(79929);let D=p.m`
  .contentContainer {
    height: 440px;
    overflow: scroll;
    scrollbar-width: none;
  }

  .contentContainer::-webkit-scrollbar {
    display: none;
  }

  wui-icon-box {
    width: 40px;
    height: 40px;
    border-radius: ${({borderRadius:a})=>a["3"]};
  }
`;var E=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let F=class extends B.f{constructor(){super(),this.unsubscribe=[],this.assets=i.f.state.assets,this.search="",this.onDebouncedSearch=C.f.debounce(a=>{this.search=a}),this.unsubscribe.push(i.f.subscribe(a=>{this.assets=a.assets}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`
      <wui-flex flexDirection="column">
        ${this.templateSearchInput()} <wui-separator></wui-separator> ${this.templateTokens()}
      </wui-flex>
    `}templateSearchInput(){return c.c`
      <wui-flex gap="2" padding="3">
        <wui-input-text
          @inputChange=${this.onInputChange.bind(this)}
          class="network-search-input"
          size="sm"
          placeholder="Search token"
          icon="search"
        ></wui-input-text>
      </wui-flex>
    `}templateTokens(){let a=this.assets.filter(a=>a.metadata.name.toLowerCase().includes(this.search.toLowerCase())),b=a.length>0;return c.c`
      <wui-flex
        class="contentContainer"
        flexDirection="column"
        .padding=${["0","3","0","3"]}
      >
        <wui-flex justifyContent="flex-start" .padding=${["4","3","3","3"]}>
          <wui-text variant="md-medium" color="secondary">Available tokens</wui-text>
        </wui-flex>
        <wui-flex flexDirection="column" gap="2">
          ${b?a.map(a=>c.c`<wui-list-item
                    .imageSrc=${a.metadata.iconUrl}
                    ?clickable=${!0}
                    @click=${this.handleTokenClick.bind(this,a)}
                  >
                    <wui-text variant="md-medium" color="primary">${a.metadata.name}</wui-text>
                    <wui-text variant="md-regular" color="secondary"
                      >${a.metadata.symbol}</wui-text
                    >
                  </wui-list-item>`):c.c`<wui-flex
                .padding=${["20","0","0","0"]}
                alignItems="center"
                flexDirection="column"
                gap="4"
              >
                <wui-icon-box icon="coinPlaceholder" color="default" size="lg"></wui-icon-box>
                <wui-flex
                  class="textContent"
                  gap="2"
                  flexDirection="column"
                  justifyContent="center"
                >
                  <wui-text variant="lg-medium" align="center" color="primary">
                    No tokens found
                  </wui-text>
                </wui-flex>
                <wui-link @click=${this.onBuyClick.bind(this)}>Buy</wui-link>
              </wui-flex>`}
        </wui-flex>
      </wui-flex>
    `}onBuyClick(){j.f.push("OnRampProviders")}onInputChange(a){this.onDebouncedSearch(a.detail)}handleTokenClick(a){i.f.setPaymentAsset(a),j.f.goBack()}};F.styles=D,E([(0,d.f)()],F.prototype,"assets",void 0),E([(0,d.f)()],F.prototype,"search",void 0),F=E([(0,l.f)("w3m-deposit-from-exchange-select-asset-view")],F),a.s(["W3mDepositFromExchangeSelectAssetView",0,F],517240),a.i(807189),a.i(517240),a.s(["W3mDepositFromExchangeSelectAssetView",0,F,"W3mDepositFromExchangeView",0,A],837116)},869609,a=>{a.i(864380),a.s([])},538822,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(684326);var e=a.i(765090),f=a.i(162611),g=a.i(459088),h=a.i(112699),i=a.i(645975);let j=f.m`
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
    />`}dispatchInputChangeEvent(){this.inputElementRef.value&&(this.inputElementRef.value.value=h.f.maskInput({value:this.inputElementRef.value.value,decimals:this.maxDecimals,integers:this.maxIntegers}),this.dispatchEvent(new CustomEvent("inputChange",{detail:this.inputElementRef.value.value,bubbles:!0,composed:!0})),this.resizeInput())}resizeInput(){if("fit"===this.widthVariant){let a=this.inputElementRef.value;if(a){let b=a.previousElementSibling;b&&(b.textContent=a.value||"0",a.style.width=`${b.offsetWidth}px`)}}}};l.styles=[g.e,g.j,j],k([(0,d.f)({type:Boolean})],l.prototype,"disabled",void 0),k([(0,d.f)({type:String})],l.prototype,"value",void 0),k([(0,d.f)({type:String})],l.prototype,"placeholder",void 0),k([(0,d.f)({type:String})],l.prototype,"widthVariant",void 0),k([(0,d.f)({type:Number})],l.prototype,"maxDecimals",void 0),k([(0,d.f)({type:Number})],l.prototype,"maxIntegers",void 0),k([(0,d.f)({type:String})],l.prototype,"fontSize",void 0),k([(0,d.f)({type:Boolean})],l.prototype,"error",void 0),l=k([(0,i.f)("wui-input-amount")],l),a.s([],538822)}]);})()