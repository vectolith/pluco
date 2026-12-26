(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,461029,a=>{"use strict";a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119),e=a.i(56350),f=a.i(675457),g=a.i(960398),h=a.i(227302),i=a.i(653157),j=a.i(803468),k=a.i(221728),l=a.i(47755),m=a.i(564126);a.i(404041);var n=a.i(645975);a.i(534420),a.i(62238),a.i(443452),a.i(746650),a.i(249536);var o=a.i(979484),p=b,q=a.i(360334);a.i(741611),a.i(748449);var r=a.i(162611);let s=r.m`
  :host {
    width: 100%;
  }

  .details-container > wui-flex {
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a["3"]};
    width: 100%;
  }

  .details-container > wui-flex > button {
    border: none;
    background: none;
    padding: ${({spacing:a})=>a["3"]};
    border-radius: ${({borderRadius:a})=>a["3"]};
    cursor: pointer;
  }

  .details-content-container {
    padding: ${({spacing:a})=>a["2"]};
    padding-top: 0px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .details-content-container > wui-flex {
    width: 100%;
  }

  .details-row {
    width: 100%;
    padding: ${({spacing:a})=>a["3"]};
    padding-left: ${({spacing:a})=>a["3"]};
    padding-right: ${({spacing:a})=>a["2"]};
    border-radius: calc(
      ${({borderRadius:a})=>a["1"]} + ${({borderRadius:a})=>a["1"]}
    );
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  .details-row-title {
    white-space: nowrap;
  }

  .details-row.provider-free-row {
    padding-right: ${({spacing:a})=>a["2"]};
  }
`;var t=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let u=q.W.CONVERT_SLIPPAGE_TOLERANCE,v=class extends p.f{constructor(){super(),this.unsubscribe=[],this.networkName=g.f.state.activeCaipNetwork?.name,this.detailsOpen=!1,this.sourceToken=l.f.state.sourceToken,this.toToken=l.f.state.toToken,this.toTokenAmount=l.f.state.toTokenAmount,this.sourceTokenPriceInUSD=l.f.state.sourceTokenPriceInUSD,this.toTokenPriceInUSD=l.f.state.toTokenPriceInUSD,this.priceImpact=l.f.state.priceImpact,this.maxSlippage=l.f.state.maxSlippage,this.networkTokenSymbol=l.f.state.networkTokenSymbol,this.inputError=l.f.state.inputError,this.unsubscribe.push(l.f.subscribe(a=>{this.sourceToken=a.sourceToken,this.toToken=a.toToken,this.toTokenAmount=a.toTokenAmount,this.priceImpact=a.priceImpact,this.maxSlippage=a.maxSlippage,this.sourceTokenPriceInUSD=a.sourceTokenPriceInUSD,this.toTokenPriceInUSD=a.toTokenPriceInUSD,this.inputError=a.inputError}))}render(){let a=this.toTokenAmount&&this.maxSlippage?f.f.bigNumber(this.toTokenAmount).minus(this.maxSlippage).toString():null;if(!this.sourceToken||!this.toToken||this.inputError)return null;let b=this.sourceTokenPriceInUSD&&this.toTokenPriceInUSD?1/this.toTokenPriceInUSD*this.sourceTokenPriceInUSD:0;return c.c`
      <wui-flex flexDirection="column" alignItems="center" gap="01" class="details-container">
        <wui-flex flexDirection="column">
          <button @click=${this.toggleDetails.bind(this)}>
            <wui-flex justifyContent="space-between" .padding=${["0","2","0","2"]}>
              <wui-flex justifyContent="flex-start" flexGrow="1" gap="2">
                <wui-text variant="sm-regular" color="primary">
                  1 ${this.sourceToken.symbol} =
                  ${f.f.formatNumberToLocalString(b,3)}
                  ${this.toToken.symbol}
                </wui-text>
                <wui-text variant="sm-regular" color="secondary">
                  $${f.f.formatNumberToLocalString(this.sourceTokenPriceInUSD)}
                </wui-text>
              </wui-flex>
              <wui-icon name="chevronBottom"></wui-icon>
            </wui-flex>
          </button>
          ${this.detailsOpen?c.c`
                <wui-flex flexDirection="column" gap="2" class="details-content-container">
                  ${this.priceImpact?c.c` <wui-flex flexDirection="column" gap="2">
                        <wui-flex
                          justifyContent="space-between"
                          alignItems="center"
                          class="details-row"
                        >
                          <wui-flex alignItems="center" gap="2">
                            <wui-text
                              class="details-row-title"
                              variant="sm-regular"
                              color="secondary"
                            >
                              Price impact
                            </wui-text>
                            <w3m-tooltip-trigger
                              text="Price impact reflects the change in market price due to your trade"
                            >
                              <wui-icon size="sm" color="default" name="info"></wui-icon>
                            </w3m-tooltip-trigger>
                          </wui-flex>
                          <wui-flex>
                            <wui-text variant="sm-regular" color="secondary">
                              ${f.f.formatNumberToLocalString(this.priceImpact,3)}%
                            </wui-text>
                          </wui-flex>
                        </wui-flex>
                      </wui-flex>`:null}
                  ${this.maxSlippage&&this.sourceToken.symbol?c.c`<wui-flex flexDirection="column" gap="2">
                        <wui-flex
                          justifyContent="space-between"
                          alignItems="center"
                          class="details-row"
                        >
                          <wui-flex alignItems="center" gap="2">
                            <wui-text
                              class="details-row-title"
                              variant="sm-regular"
                              color="secondary"
                            >
                              Max. slippage
                            </wui-text>
                            <w3m-tooltip-trigger
                              text=${`Max slippage sets the minimum amount you must receive for the transaction to proceed. ${a?`Transaction will be reversed if you receive less than ${f.f.formatNumberToLocalString(a,6)} ${this.toToken.symbol} due to price changes.`:""}`}
                            >
                              <wui-icon size="sm" color="default" name="info"></wui-icon>
                            </w3m-tooltip-trigger>
                          </wui-flex>
                          <wui-flex>
                            <wui-text variant="sm-regular" color="secondary">
                              ${f.f.formatNumberToLocalString(this.maxSlippage,6)}
                              ${this.toToken.symbol} ${u}%
                            </wui-text>
                          </wui-flex>
                        </wui-flex>
                      </wui-flex>`:null}
                  <wui-flex flexDirection="column" gap="2">
                    <wui-flex
                      justifyContent="space-between"
                      alignItems="center"
                      class="details-row provider-free-row"
                    >
                      <wui-flex alignItems="center" gap="2">
                        <wui-text class="details-row-title" variant="sm-regular" color="secondary">
                          Provider fee
                        </wui-text>
                      </wui-flex>
                      <wui-flex>
                        <wui-text variant="sm-regular" color="secondary">0.85%</wui-text>
                      </wui-flex>
                    </wui-flex>
                  </wui-flex>
                </wui-flex>
              `:null}
        </wui-flex>
      </wui-flex>
    `}toggleDetails(){this.detailsOpen=!this.detailsOpen}};v.styles=[s],t([(0,e.f)()],v.prototype,"networkName",void 0),t([(0,d.f)()],v.prototype,"detailsOpen",void 0),t([(0,e.f)()],v.prototype,"sourceToken",void 0),t([(0,e.f)()],v.prototype,"toToken",void 0),t([(0,e.f)()],v.prototype,"toTokenAmount",void 0),t([(0,e.f)()],v.prototype,"sourceTokenPriceInUSD",void 0),t([(0,e.f)()],v.prototype,"toTokenPriceInUSD",void 0),t([(0,e.f)()],v.prototype,"priceImpact",void 0),t([(0,e.f)()],v.prototype,"maxSlippage",void 0),t([(0,e.f)()],v.prototype,"networkTokenSymbol",void 0),t([(0,e.f)()],v.prototype,"inputError",void 0),v=t([(0,n.f)("w3m-swap-details")],v);var w=b;a.i(780313);let x=r.m`
  :host {
    width: 100%;
  }

  :host > wui-flex {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    border-radius: ${({borderRadius:a})=>a["5"]};
    padding: ${({spacing:a})=>a["5"]};
    padding-right: ${({spacing:a})=>a["3"]};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    box-shadow: inset 0px 0px 0px 1px ${({tokens:a})=>a.theme.foregroundPrimary};
    width: 100%;
    height: 100px;
    box-sizing: border-box;
    position: relative;
  }

  wui-shimmer.market-value {
    opacity: 0;
  }

  :host > wui-flex > svg.input_mask {
    position: absolute;
    inset: 0;
    z-index: 5;
  }

  :host wui-flex .input_mask__border,
  :host wui-flex .input_mask__background {
    transition: fill ${({durations:a})=>a.md}
      ${({easings:a})=>a["ease-out-power-1"]};
    will-change: fill;
  }

  :host wui-flex .input_mask__border {
    fill: ${({tokens:a})=>a.core.glass010};
  }

  :host wui-flex .input_mask__background {
    fill: ${({tokens:a})=>a.theme.foregroundPrimary};
  }
`;var y=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let z=class extends w.f{constructor(){super(...arguments),this.target="sourceToken"}render(){return c.c`
      <wui-flex class justifyContent="space-between">
        <wui-flex
          flex="1"
          flexDirection="column"
          alignItems="flex-start"
          justifyContent="center"
          class="swap-input"
          gap="1"
        >
          <wui-shimmer width="80px" height="40px" rounded variant="light"></wui-shimmer>
        </wui-flex>
        ${this.templateTokenSelectButton()}
      </wui-flex>
    `}templateTokenSelectButton(){return c.c`
      <wui-flex
        class="swap-token-button"
        flexDirection="column"
        alignItems="flex-end"
        justifyContent="center"
        gap="1"
      >
        <wui-shimmer width="80px" height="40px" rounded variant="light"></wui-shimmer>
      </wui-flex>
    `}};z.styles=[x],y([(0,d.f)()],z.prototype,"target",void 0),z=y([(0,n.f)("w3m-swap-input-skeleton")],z);var A=b;let B={numericInputKeyDown(a,b,c){let d=a.metaKey||a.ctrlKey,e=a.key,f=e.toLocaleLowerCase(),g=","===e,h="."===e,i=e>="0"&&e<="9";d||"a"!==f&&"c"!==f&&"v"!==f&&"x"!==f||a.preventDefault(),"0"!==b||g||h||"0"!==e||a.preventDefault(),"0"===b&&i&&(c(e),a.preventDefault()),(g||h)&&(b||(c("0."),a.preventDefault()),(b?.includes(".")||b?.includes(","))&&a.preventDefault()),i||["Backspace","Meta","Ctrl","a","A","c","C","x","X","v","V","ArrowLeft","ArrowRight","Tab"].includes(e)||h||g||a.preventDefault()}};a.i(497521);let C=r.m`
  :host > wui-flex {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    border-radius: ${({borderRadius:a})=>a["5"]};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    padding: ${({spacing:a})=>a["5"]};
    padding-right: ${({spacing:a})=>a["3"]};
    width: 100%;
    height: 100px;
    box-sizing: border-box;
    box-shadow: inset 0px 0px 0px 1px ${({tokens:a})=>a.theme.foregroundPrimary};
    position: relative;
    transition: box-shadow ${({easings:a})=>a["ease-out-power-1"]}
      ${({durations:a})=>a.lg};
    will-change: background-color;
  }

  :host wui-flex.focus {
    box-shadow: inset 0px 0px 0px 1px ${({tokens:a})=>a.core.glass010};
  }

  :host > wui-flex .swap-input,
  :host > wui-flex .swap-token-button {
    z-index: 10;
  }

  :host > wui-flex .swap-token-button {
    flex-shrink: 0;
  }

  :host > wui-flex .swap-input {
    -webkit-mask-image: linear-gradient(
      270deg,
      transparent 0px,
      transparent 8px,
      black 24px,
      black 25px,
      black 32px,
      black 100%
    );
    mask-image: linear-gradient(
      270deg,
      transparent 0px,
      transparent 8px,
      black 24px,
      black 25px,
      black 32px,
      black 100%
    );
  }

  :host > wui-flex .swap-input input {
    background: none;
    border: none;
    height: 42px;
    width: 100%;
    font-size: 32px;
    font-style: normal;
    font-weight: 400;
    line-height: 130%;
    letter-spacing: -1.28px;
    outline: none;
    caret-color: ${({tokens:a})=>a.core.textAccentPrimary};
    color: ${({tokens:a})=>a.theme.textPrimary};
    padding: 0px;
  }

  :host > wui-flex .swap-input input:focus-visible {
    outline: none;
  }

  :host > wui-flex .swap-input input::-webkit-outer-spin-button,
  :host > wui-flex .swap-input input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  .max-value-button {
    background-color: transparent;
    border: none;
    cursor: pointer;
    color: ${({tokens:a})=>a.core.glass010};
    padding-left: 0px;
  }

  .market-value {
    min-height: 18px;
  }
`;var D=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let E=class extends A.f{constructor(){super(...arguments),this.focused=!1,this.price=0,this.target="sourceToken",this.onSetAmount=null,this.onSetMaxValue=null,this.autoFocus=!1}firstUpdated(){this.autoFocus&&requestAnimationFrame(()=>{let a=this.shadowRoot?.querySelector("input");a?.focus()})}render(){let a=this.marketValue||"0",b=f.f.bigNumber(a).gt("0");return c.c`
      <wui-flex
        class="${this.focused?"focus":""}"
        justifyContent="space-between"
        alignItems="center"
      >
        <wui-flex
          flex="1"
          flexDirection="column"
          alignItems="flex-start"
          justifyContent="center"
          class="swap-input"
        >
          <input
            data-testid="swap-input-${this.target}"
            @focusin=${()=>this.onFocusChange(!0)}
            @focusout=${()=>this.onFocusChange(!1)}
            ?disabled=${this.disabled}
            value=${this.value||""}
            @input=${this.dispatchInputChangeEvent}
            @keydown=${this.handleKeydown}
            placeholder="0"
            type="text"
            inputmode="decimal"
            pattern="[0-9,.]*"
          />
          <wui-text class="market-value" variant="sm-regular" color="secondary">
            ${b?`$${f.f.formatNumberToLocalString(this.marketValue,2)}`:null}
          </wui-text>
        </wui-flex>
        ${this.templateTokenSelectButton()}
      </wui-flex>
    `}handleKeydown(a){return B.numericInputKeyDown(a,this.value,a=>this.onSetAmount?.(this.target,a))}dispatchInputChangeEvent(a){if(!this.onSetAmount)return;let b=a.target.value.replace(/[^0-9.]/gu,"");","===b||"."===b?this.onSetAmount(this.target,"0."):b.endsWith(",")?this.onSetAmount(this.target,b.replace(",",".")):this.onSetAmount(this.target,b)}setMaxValueToInput(){this.onSetMaxValue?.(this.target,this.balance)}templateTokenSelectButton(){return this.token?c.c`
      <wui-flex
        class="swap-token-button"
        flexDirection="column"
        alignItems="flex-end"
        justifyContent="center"
        gap="1"
      >
        <wui-token-button
          data-testid="swap-input-token-${this.target}"
          text=${this.token.symbol}
          imageSrc=${this.token.logoUri}
          @click=${this.onSelectToken.bind(this)}
        >
        </wui-token-button>
        <wui-flex alignItems="center" gap="1"> ${this.tokenBalanceTemplate()} </wui-flex>
      </wui-flex>
    `:c.c` <wui-button
        data-testid="swap-select-token-button-${this.target}"
        class="swap-token-button"
        size="md"
        variant="neutral-secondary"
        @click=${this.onSelectToken.bind(this)}
      >
        Select token
      </wui-button>`}tokenBalanceTemplate(){let a=f.f.multiply(this.balance,this.price),b=!!a&&a?.gt(5e-5);return c.c`
      ${b?c.c`<wui-text variant="sm-regular" color="secondary">
            ${f.f.formatNumberToLocalString(this.balance,2)}
          </wui-text>`:null}
      ${"sourceToken"===this.target?this.tokenActionButtonTemplate(b):null}
    `}tokenActionButtonTemplate(a){return a?c.c` <button class="max-value-button" @click=${this.setMaxValueToInput.bind(this)}>
        <wui-text color="accent-primary" variant="sm-medium">Max</wui-text>
      </button>`:c.c` <button class="max-value-button" @click=${this.onBuyToken.bind(this)}>
      <wui-text color="accent-primary" variant="sm-medium">Buy</wui-text>
    </button>`}onFocusChange(a){this.focused=a}onSelectToken(){i.f.sendEvent({type:"track",event:"CLICK_SELECT_TOKEN_TO_SWAP"}),k.f.push("SwapSelectToken",{target:this.target})}onBuyToken(){k.f.push("OnRampProviders")}};E.styles=[C],D([(0,d.f)()],E.prototype,"focused",void 0),D([(0,d.f)()],E.prototype,"balance",void 0),D([(0,d.f)()],E.prototype,"value",void 0),D([(0,d.f)()],E.prototype,"price",void 0),D([(0,d.f)()],E.prototype,"marketValue",void 0),D([(0,d.f)()],E.prototype,"disabled",void 0),D([(0,d.f)()],E.prototype,"target",void 0),D([(0,d.f)()],E.prototype,"token",void 0),D([(0,d.f)()],E.prototype,"onSetAmount",void 0),D([(0,d.f)()],E.prototype,"onSetMaxValue",void 0),D([(0,d.f)({type:Boolean})],E.prototype,"autoFocus",void 0),E=D([(0,n.f)("w3m-swap-input")],E);let F=r.m`
  :host > wui-flex:first-child {
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
  }

  :host > wui-flex:first-child::-webkit-scrollbar {
    display: none;
  }

  wui-loading-hexagon {
    position: absolute;
  }

  .action-button {
    width: 100%;
    border-radius: ${({borderRadius:a})=>a["4"]};
  }

  .action-button:disabled {
    border-color: 1px solid ${({tokens:a})=>a.core.glass010};
  }

  .swap-inputs-container {
    position: relative;
  }

  wui-icon-box {
    width: 32px;
    height: 32px;
    border-radius: ${({borderRadius:a})=>a["10"]} !important;
    border: 4px solid ${({tokens:a})=>a.theme.backgroundPrimary};
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 3;
  }

  .replace-tokens-button-container {
    display: flex;
    justify-content: center;
    align-items: center;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    gap: ${({spacing:a})=>a["2"]};
    border-radius: ${({borderRadius:a})=>a["4"]};
    background-color: ${({tokens:a})=>a.theme.backgroundPrimary};
    padding: ${({spacing:a})=>a["2"]};
  }

  .details-container > wui-flex {
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a["3"]};
    width: 100%;
  }

  .details-container > wui-flex > button {
    border: none;
    background: none;
    padding: ${({spacing:a})=>a["3"]};
    border-radius: ${({borderRadius:a})=>a["3"]};
    transition: background ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background;
  }

  .details-container > wui-flex > button:hover {
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  .details-content-container {
    padding: ${({spacing:a})=>a["2"]};
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .details-content-container > wui-flex {
    width: 100%;
  }

  .details-row {
    width: 100%;
    padding: ${({spacing:a})=>a["3"]} ${({spacing:a})=>a["5"]};
    border-radius: ${({borderRadius:a})=>a["3"]};
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
  }
`;var G=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let H=class extends b.f{subscribe({resetSwapState:a,initializeSwapState:b}){return()=>{g.f.subscribeKey("activeCaipNetwork",c=>this.onCaipNetworkChange({newCaipNetwork:c,resetSwapState:a,initializeSwapState:b})),g.f.subscribeChainProp("accountState",c=>{this.onCaipAddressChange({newCaipAddress:c?.caipAddress,resetSwapState:a,initializeSwapState:b})})}}constructor(){super(),this.unsubscribe=[],this.initialParams=k.f.state.data?.swap,this.detailsOpen=!1,this.caipAddress=g.f.getAccountData()?.caipAddress,this.caipNetworkId=g.f.state.activeCaipNetwork?.caipNetworkId,this.initialized=l.f.state.initialized,this.loadingQuote=l.f.state.loadingQuote,this.loadingPrices=l.f.state.loadingPrices,this.loadingTransaction=l.f.state.loadingTransaction,this.sourceToken=l.f.state.sourceToken,this.sourceTokenAmount=l.f.state.sourceTokenAmount,this.sourceTokenPriceInUSD=l.f.state.sourceTokenPriceInUSD,this.toToken=l.f.state.toToken,this.toTokenAmount=l.f.state.toTokenAmount,this.toTokenPriceInUSD=l.f.state.toTokenPriceInUSD,this.inputError=l.f.state.inputError,this.fetchError=l.f.state.fetchError,this.lastTokenPriceUpdate=0,this.minTokenPriceUpdateInterval=1e4,this.visibilityChangeHandler=()=>{document?.hidden?(clearInterval(this.interval),this.interval=void 0):this.startTokenPriceInterval()},this.startTokenPriceInterval=()=>{this.interval&&Date.now()-this.lastTokenPriceUpdate<this.minTokenPriceUpdateInterval||(this.lastTokenPriceUpdate&&Date.now()-this.lastTokenPriceUpdate>this.minTokenPriceUpdateInterval&&this.fetchTokensAndValues(),clearInterval(this.interval),this.interval=setInterval(()=>{this.fetchTokensAndValues()},this.minTokenPriceUpdateInterval))},this.watchTokensAndValues=()=>{this.sourceToken&&this.toToken&&(this.subscribeToVisibilityChange(),this.startTokenPriceInterval())},this.onDebouncedGetSwapCalldata=h.f.debounce(async()=>{await l.f.swapTokens()},200),this.subscribe({resetSwapState:!0,initializeSwapState:!1})(),this.unsubscribe.push(this.subscribe({resetSwapState:!1,initializeSwapState:!0}),j.f.subscribeKey("open",a=>{a||l.f.resetState()}),k.f.subscribeKey("view",a=>{a.includes("Swap")||l.f.resetValues()}),l.f.subscribe(a=>{this.initialized=a.initialized,this.loadingQuote=a.loadingQuote,this.loadingPrices=a.loadingPrices,this.loadingTransaction=a.loadingTransaction,this.sourceToken=a.sourceToken,this.sourceTokenAmount=a.sourceTokenAmount,this.sourceTokenPriceInUSD=a.sourceTokenPriceInUSD,this.toToken=a.toToken,this.toTokenAmount=a.toTokenAmount,this.toTokenPriceInUSD=a.toTokenPriceInUSD,this.inputError=a.inputError,this.fetchError=a.fetchError,a.sourceToken&&a.toToken&&this.watchTokensAndValues()}))}async firstUpdated(){l.f.initializeState(),this.watchTokensAndValues(),await this.handleSwapParameters()}disconnectedCallback(){this.unsubscribe.forEach(a=>a?.()),clearInterval(this.interval),document?.removeEventListener("visibilitychange",this.visibilityChangeHandler)}render(){return c.c`
      <wui-flex flexDirection="column" .padding=${["0","4","4","4"]} gap="3">
        ${this.initialized?this.templateSwap():this.templateLoading()}
      </wui-flex>
    `}subscribeToVisibilityChange(){document?.removeEventListener("visibilitychange",this.visibilityChangeHandler),document?.addEventListener("visibilitychange",this.visibilityChangeHandler)}fetchTokensAndValues(){l.f.getNetworkTokenPrice(),l.f.getMyTokensWithBalance(),l.f.swapTokens(),this.lastTokenPriceUpdate=Date.now()}templateSwap(){return c.c`
      <wui-flex flexDirection="column" gap="3">
        <wui-flex flexDirection="column" alignItems="center" gap="2" class="swap-inputs-container">
          ${this.templateTokenInput("sourceToken",this.sourceToken)}
          ${this.templateTokenInput("toToken",this.toToken)} ${this.templateReplaceTokensButton()}
        </wui-flex>
        ${this.templateDetails()} ${this.templateActionButton()}
      </wui-flex>
    `}actionButtonLabel(){let a=!this.sourceTokenAmount||"0"===this.sourceTokenAmount;return this.fetchError?"Swap":this.sourceToken&&this.toToken?a?"Enter amount":this.inputError?this.inputError:"Review swap":"Select token"}templateReplaceTokensButton(){return c.c`
      <wui-flex class="replace-tokens-button-container">
        <wui-icon-box
          @click=${this.onSwitchTokens.bind(this)}
          icon="recycleHorizontal"
          size="md"
          variant="default"
        ></wui-icon-box>
      </wui-flex>
    `}templateLoading(){return c.c`
      <wui-flex flexDirection="column" gap="4">
        <wui-flex flexDirection="column" alignItems="center" gap="2" class="swap-inputs-container">
          <w3m-swap-input-skeleton target="sourceToken"></w3m-swap-input-skeleton>
          <w3m-swap-input-skeleton target="toToken"></w3m-swap-input-skeleton>
          ${this.templateReplaceTokensButton()}
        </wui-flex>
        ${this.templateActionButton()}
      </wui-flex>
    `}templateTokenInput(a,b){let d=l.f.state.myTokensWithBalance?.find(a=>a?.address===b?.address),e="toToken"===a?this.toTokenAmount:this.sourceTokenAmount,g="toToken"===a?this.toTokenPriceInUSD:this.sourceTokenPriceInUSD,h=f.f.parseLocalStringToNumber(e)*g;return c.c`<w3m-swap-input
      .value=${"toToken"===a?this.toTokenAmount:this.sourceTokenAmount}
      .disabled=${"toToken"===a}
      .onSetAmount=${this.handleChangeAmount.bind(this)}
      target=${a}
      .token=${b}
      .balance=${d?.quantity?.numeric}
      .price=${d?.price}
      .marketValue=${h}
      .onSetMaxValue=${this.onSetMaxValue.bind(this)}
      ?autoFocus=${"sourceToken"===a}
    ></w3m-swap-input>`}onSetMaxValue(a,b){let c=f.f.bigNumber(b||"0");if(!c.gt(0))return void this.handleChangeAmount(a,"0");let d="sourceToken"===a?this.sourceToken:this.toToken,e=d?.decimals??18,{networkAddress:g}=l.f.getParams(),h=l.f.state.gasFee;if("sourceToken"===a&&d?.address===g&&h&&"0"!==h){let b=150000n*BigInt(h),d=f.f.bigNumber(b.toString()).div(f.f.bigNumber(10).pow(e)),g=c.minus(d);this.handleChangeAmount(a,g.gt(0)?g.toFixed(e,0):"0")}else this.handleChangeAmount(a,c.toFixed(e,0))}templateDetails(){return this.sourceToken&&this.toToken&&!this.inputError?c.c`<w3m-swap-details .detailsOpen=${this.detailsOpen}></w3m-swap-details>`:null}handleChangeAmount(a,b){l.f.clearError(),"sourceToken"===a?l.f.setSourceTokenAmount(b):l.f.setToTokenAmount(b),this.onDebouncedGetSwapCalldata()}templateActionButton(){let a=!this.toToken||!this.sourceToken,b=!this.sourceTokenAmount||"0"===this.sourceTokenAmount,d=this.loadingQuote||this.loadingPrices||this.loadingTransaction,e=d||a||b||this.inputError;return c.c` <wui-flex gap="2">
      <wui-button
        data-testid="swap-action-button"
        class="action-button"
        fullWidth
        size="lg"
        borderRadius="xs"
        variant="accent-primary"
        ?loading=${!!d}
        ?disabled=${!!e}
        @click=${this.onSwapPreview.bind(this)}
      >
        ${this.actionButtonLabel()}
      </wui-button>
    </wui-flex>`}async onSwitchTokens(){await l.f.switchTokens()}async onSwapPreview(){this.fetchError&&await l.f.swapTokens(),i.f.sendEvent({type:"track",event:"INITIATE_SWAP",properties:{network:this.caipNetworkId||"",swapFromToken:this.sourceToken?.symbol||"",swapToToken:this.toToken?.symbol||"",swapFromAmount:this.sourceTokenAmount||"",swapToAmount:this.toTokenAmount||"",isSmartAccount:(0,m.P)(g.f.state.activeChain)===o.P.ACCOUNT_TYPES.SMART_ACCOUNT}}),k.f.push("SwapPreview")}async handleSwapParameters(){if(this.initialParams){if(!l.f.state.initialized){let a=new Promise(a=>{let b=l.f.subscribeKey("initialized",c=>{c&&(b?.(),a())})});await a}await this.setSwapParameters(this.initialParams)}}async setSwapParameters({amount:a,fromToken:b,toToken:c}){if(!l.f.state.tokens||!l.f.state.myTokensWithBalance){let a=new Promise(a=>{let b=l.f.subscribeKey("myTokensWithBalance",c=>{c&&c.length>0&&(b?.(),a())});setTimeout(()=>{b?.(),a()},5e3)});await a}let d=[...l.f.state.tokens||[],...l.f.state.myTokensWithBalance||[]];if(b){let a=d.find(a=>a.symbol.toLowerCase()===b.toLowerCase());a&&l.f.setSourceToken(a)}if(c){let a=d.find(a=>a.symbol.toLowerCase()===c.toLowerCase());a&&l.f.setToToken(a)}a&&!isNaN(Number(a))&&l.f.setSourceTokenAmount(a)}onCaipAddressChange({newCaipAddress:a,resetSwapState:b,initializeSwapState:c}){this.caipAddress!==a&&(this.caipAddress=a,b&&l.f.resetState(),c&&l.f.initializeState())}onCaipNetworkChange({newCaipNetwork:a,resetSwapState:b,initializeSwapState:c}){this.caipNetworkId!==a?.caipNetworkId&&(this.caipNetworkId=a?.caipNetworkId,b&&l.f.resetState(),c&&l.f.initializeState())}};H.styles=F,G([(0,d.f)({type:Object})],H.prototype,"initialParams",void 0),G([(0,e.f)()],H.prototype,"interval",void 0),G([(0,e.f)()],H.prototype,"detailsOpen",void 0),G([(0,e.f)()],H.prototype,"caipAddress",void 0),G([(0,e.f)()],H.prototype,"caipNetworkId",void 0),G([(0,e.f)()],H.prototype,"initialized",void 0),G([(0,e.f)()],H.prototype,"loadingQuote",void 0),G([(0,e.f)()],H.prototype,"loadingPrices",void 0),G([(0,e.f)()],H.prototype,"loadingTransaction",void 0),G([(0,e.f)()],H.prototype,"sourceToken",void 0),G([(0,e.f)()],H.prototype,"sourceTokenAmount",void 0),G([(0,e.f)()],H.prototype,"sourceTokenPriceInUSD",void 0),G([(0,e.f)()],H.prototype,"toToken",void 0),G([(0,e.f)()],H.prototype,"toTokenAmount",void 0),G([(0,e.f)()],H.prototype,"toTokenPriceInUSD",void 0),G([(0,e.f)()],H.prototype,"inputError",void 0),G([(0,e.f)()],H.prototype,"fetchError",void 0),G([(0,e.f)()],H.prototype,"lastTokenPriceUpdate",void 0),H=G([(0,n.f)("w3m-swap-view")],H),a.s(["W3mSwapView",0,H],169077);var I=b;let J=r.m`
  :host > wui-flex:first-child {
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
  }

  :host > wui-flex:first-child::-webkit-scrollbar {
    display: none;
  }

  .preview-container,
  .details-container {
    width: 100%;
  }

  .token-image {
    width: 24px;
    height: 24px;
    box-shadow: 0 0 0 2px ${({tokens:a})=>a.core.glass010};
    border-radius: 12px;
  }

  wui-loading-hexagon {
    position: absolute;
  }

  .token-item {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: ${({spacing:a})=>a["2"]};
    padding: ${({spacing:a})=>a["2"]};
    height: 40px;
    border: none;
    border-radius: 80px;
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    box-shadow: inset 0 0 0 1px ${({tokens:a})=>a.theme.foregroundPrimary};
    cursor: pointer;
    transition: background ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background;
  }

  .token-item:hover {
    background: ${({tokens:a})=>a.core.glass010};
  }

  .preview-token-details-container {
    width: 100%;
  }

  .details-row {
    width: 100%;
    padding: ${({spacing:a})=>a["3"]} ${({spacing:a})=>a["5"]};
    border-radius: ${({borderRadius:a})=>a["3"]};
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  .action-buttons-container {
    width: 100%;
    gap: ${({spacing:a})=>a["2"]};
  }

  .action-buttons-container > button {
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    height: 48px;
    border-radius: ${({borderRadius:a})=>a["4"]};
    border: none;
    box-shadow: inset 0 0 0 1px ${({tokens:a})=>a.core.glass010};
  }

  .action-buttons-container > button:disabled {
    opacity: 0.8;
    cursor: not-allowed;
  }

  .action-button > wui-loading-spinner {
    display: inline-block;
  }

  .cancel-button:hover,
  .action-button:hover {
    cursor: pointer;
  }

  .action-buttons-container > wui-button.cancel-button {
    flex: 2;
  }

  .action-buttons-container > wui-button.action-button {
    flex: 4;
  }

  .action-buttons-container > button.action-button > wui-text {
    color: white;
  }

  .details-container > wui-flex {
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a["3"]};
    width: 100%;
  }

  .details-container > wui-flex > button {
    border: none;
    background: none;
    padding: ${({spacing:a})=>a["3"]};
    border-radius: ${({borderRadius:a})=>a["3"]};
    transition: background ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background;
  }

  .details-container > wui-flex > button:hover {
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  .details-content-container {
    padding: ${({spacing:a})=>a["2"]};
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .details-content-container > wui-flex {
    width: 100%;
  }

  .details-row {
    width: 100%;
    padding: ${({spacing:a})=>a["3"]} ${({spacing:a})=>a["5"]};
    border-radius: ${({borderRadius:a})=>a["3"]};
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
  }
`;var K=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let L=class extends I.f{constructor(){super(),this.unsubscribe=[],this.detailsOpen=!0,this.approvalTransaction=l.f.state.approvalTransaction,this.swapTransaction=l.f.state.swapTransaction,this.sourceToken=l.f.state.sourceToken,this.sourceTokenAmount=l.f.state.sourceTokenAmount??"",this.sourceTokenPriceInUSD=l.f.state.sourceTokenPriceInUSD,this.balanceSymbol=g.f.getAccountData()?.balanceSymbol,this.toToken=l.f.state.toToken,this.toTokenAmount=l.f.state.toTokenAmount??"",this.toTokenPriceInUSD=l.f.state.toTokenPriceInUSD,this.caipNetwork=g.f.state.activeCaipNetwork,this.inputError=l.f.state.inputError,this.loadingQuote=l.f.state.loadingQuote,this.loadingApprovalTransaction=l.f.state.loadingApprovalTransaction,this.loadingBuildTransaction=l.f.state.loadingBuildTransaction,this.loadingTransaction=l.f.state.loadingTransaction,this.unsubscribe.push(g.f.subscribeChainProp("accountState",a=>{a?.balanceSymbol!==this.balanceSymbol&&k.f.goBack()}),g.f.subscribeKey("activeCaipNetwork",a=>{this.caipNetwork!==a&&(this.caipNetwork=a)}),l.f.subscribe(a=>{this.approvalTransaction=a.approvalTransaction,this.swapTransaction=a.swapTransaction,this.sourceToken=a.sourceToken,this.toToken=a.toToken,this.toTokenPriceInUSD=a.toTokenPriceInUSD,this.sourceTokenAmount=a.sourceTokenAmount??"",this.toTokenAmount=a.toTokenAmount??"",this.inputError=a.inputError,a.inputError&&k.f.goBack(),this.loadingQuote=a.loadingQuote,this.loadingApprovalTransaction=a.loadingApprovalTransaction,this.loadingBuildTransaction=a.loadingBuildTransaction,this.loadingTransaction=a.loadingTransaction}))}firstUpdated(){l.f.getTransaction(),this.refreshTransaction()}disconnectedCallback(){this.unsubscribe.forEach(a=>a?.()),clearInterval(this.interval)}render(){return c.c`
      <wui-flex flexDirection="column" .padding=${["0","4","4","4"]} gap="3">
        ${this.templateSwap()}
      </wui-flex>
    `}refreshTransaction(){this.interval=setInterval(()=>{l.f.getApprovalLoadingState()||l.f.getTransaction()},1e4)}templateSwap(){let a=`${f.f.formatNumberToLocalString(parseFloat(this.sourceTokenAmount))} ${this.sourceToken?.symbol}`,b=`${f.f.formatNumberToLocalString(parseFloat(this.toTokenAmount))} ${this.toToken?.symbol}`,d=parseFloat(this.sourceTokenAmount)*this.sourceTokenPriceInUSD,e=parseFloat(this.toTokenAmount)*this.toTokenPriceInUSD,g=f.f.formatNumberToLocalString(d),h=f.f.formatNumberToLocalString(e),i=this.loadingQuote||this.loadingBuildTransaction||this.loadingTransaction||this.loadingApprovalTransaction;return c.c`
      <wui-flex flexDirection="column" alignItems="center" gap="4">
        <wui-flex class="preview-container" flexDirection="column" alignItems="flex-start" gap="4">
          <wui-flex
            class="preview-token-details-container"
            alignItems="center"
            justifyContent="space-between"
            gap="4"
          >
            <wui-flex flexDirection="column" alignItems="flex-start" gap="01">
              <wui-text variant="sm-regular" color="secondary">Send</wui-text>
              <wui-text variant="md-regular" color="primary">$${g}</wui-text>
            </wui-flex>
            <wui-token-button
              flexDirection="row-reverse"
              text=${a}
              imageSrc=${this.sourceToken?.logoUri}
            >
            </wui-token-button>
          </wui-flex>
          <wui-icon name="recycleHorizontal" color="default" size="md"></wui-icon>
          <wui-flex
            class="preview-token-details-container"
            alignItems="center"
            justifyContent="space-between"
            gap="4"
          >
            <wui-flex flexDirection="column" alignItems="flex-start" gap="01">
              <wui-text variant="sm-regular" color="secondary">Receive</wui-text>
              <wui-text variant="md-regular" color="primary">$${h}</wui-text>
            </wui-flex>
            <wui-token-button
              flexDirection="row-reverse"
              text=${b}
              imageSrc=${this.toToken?.logoUri}
            >
            </wui-token-button>
          </wui-flex>
        </wui-flex>

        ${this.templateDetails()}

        <wui-flex flexDirection="row" alignItems="center" justifyContent="center" gap="2">
          <wui-icon size="sm" color="default" name="info"></wui-icon>
          <wui-text variant="sm-regular" color="secondary">Review transaction carefully</wui-text>
        </wui-flex>

        <wui-flex
          class="action-buttons-container"
          flexDirection="row"
          alignItems="center"
          justifyContent="space-between"
          gap="2"
        >
          <wui-button
            class="cancel-button"
            fullWidth
            size="lg"
            borderRadius="xs"
            variant="neutral-secondary"
            @click=${this.onCancelTransaction.bind(this)}
          >
            <wui-text variant="md-medium" color="secondary">Cancel</wui-text>
          </wui-button>
          <wui-button
            class="action-button"
            fullWidth
            size="lg"
            borderRadius="xs"
            variant="accent-primary"
            ?loading=${i}
            ?disabled=${i}
            @click=${this.onSendTransaction.bind(this)}
          >
            <wui-text variant="md-medium" color="invert"> ${this.actionButtonLabel()} </wui-text>
          </wui-button>
        </wui-flex>
      </wui-flex>
    `}templateDetails(){return this.sourceToken&&this.toToken&&!this.inputError?c.c`<w3m-swap-details .detailsOpen=${this.detailsOpen}></w3m-swap-details>`:null}actionButtonLabel(){return this.loadingApprovalTransaction?"Approving...":this.approvalTransaction?"Approve":"Swap"}onCancelTransaction(){k.f.goBack()}onSendTransaction(){this.approvalTransaction?l.f.sendTransactionForApproval(this.approvalTransaction):l.f.sendTransactionForSwap(this.swapTransaction)}};L.styles=J,K([(0,e.f)()],L.prototype,"interval",void 0),K([(0,e.f)()],L.prototype,"detailsOpen",void 0),K([(0,e.f)()],L.prototype,"approvalTransaction",void 0),K([(0,e.f)()],L.prototype,"swapTransaction",void 0),K([(0,e.f)()],L.prototype,"sourceToken",void 0),K([(0,e.f)()],L.prototype,"sourceTokenAmount",void 0),K([(0,e.f)()],L.prototype,"sourceTokenPriceInUSD",void 0),K([(0,e.f)()],L.prototype,"balanceSymbol",void 0),K([(0,e.f)()],L.prototype,"toToken",void 0),K([(0,e.f)()],L.prototype,"toTokenAmount",void 0),K([(0,e.f)()],L.prototype,"toTokenPriceInUSD",void 0),K([(0,e.f)()],L.prototype,"caipNetwork",void 0),K([(0,e.f)()],L.prototype,"inputError",void 0),K([(0,e.f)()],L.prototype,"loadingQuote",void 0),K([(0,e.f)()],L.prototype,"loadingApprovalTransaction",void 0),K([(0,e.f)()],L.prototype,"loadingBuildTransaction",void 0),K([(0,e.f)()],L.prototype,"loadingTransaction",void 0),L=K([(0,n.f)("w3m-swap-preview-view")],L),a.s(["W3mSwapPreviewView",0,L],292114);var M=b,N=a.i(608601);a.i(6957);var O=b;a.i(864380),a.i(839009),a.i(73944);var P=a.i(459088);let Q=r.m`
  :host {
    width: 100%;
    height: 60px;
    min-height: 60px;
  }

  :host > wui-flex {
    cursor: pointer;
    height: 100%;
    display: flex;
    column-gap: ${({spacing:a})=>a["3"]};
    padding: ${({spacing:a})=>a["2"]};
    padding-right: ${({spacing:a})=>a["4"]};
    width: 100%;
    background-color: transparent;
    border-radius: ${({borderRadius:a})=>a["4"]};
    color: ${({tokens:a})=>a.theme.foregroundSecondary};
    transition:
      background-color ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      opacity ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color, opacity;
  }

  @media (hover: hover) and (pointer: fine) {
    :host > wui-flex:hover {
      background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    }

    :host > wui-flex:active {
      background-color: ${({tokens:a})=>a.core.glass010};
    }
  }

  :host([disabled]) > wui-flex {
    opacity: 0.6;
  }

  :host([disabled]) > wui-flex:hover {
    background-color: transparent;
  }

  :host > wui-flex > wui-flex {
    flex: 1;
  }

  :host > wui-flex > wui-image,
  :host > wui-flex > .token-item-image-placeholder {
    width: 40px;
    max-width: 40px;
    height: 40px;
    border-radius: ${({borderRadius:a})=>a["20"]};
    position: relative;
  }

  :host > wui-flex > .token-item-image-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  :host > wui-flex > wui-image::after,
  :host > wui-flex > .token-item-image-placeholder::after {
    position: absolute;
    content: '';
    inset: 0;
    box-shadow: inset 0 0 0 1px ${({tokens:a})=>a.core.glass010};
    border-radius: ${({borderRadius:a})=>a["8"]};
  }

  button > wui-icon-box[data-variant='square-blue'] {
    border-radius: ${({borderRadius:a})=>a["2"]};
    position: relative;
    border: none;
    width: 36px;
    height: 36px;
  }
`;var R=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let S=class extends O.f{constructor(){super(),this.observer=new IntersectionObserver(()=>void 0),this.imageSrc=void 0,this.name=void 0,this.symbol=void 0,this.price=void 0,this.amount=void 0,this.visible=!1,this.imageError=!1,this.observer=new IntersectionObserver(a=>{a.forEach(a=>{a.isIntersecting?this.visible=!0:this.visible=!1})},{threshold:.1})}firstUpdated(){this.observer.observe(this)}disconnectedCallback(){this.observer.disconnect()}render(){if(!this.visible)return null;let a=this.amount&&this.price?f.f.multiply(this.price,this.amount)?.toFixed(3):null;return c.c`
      <wui-flex alignItems="center">
        ${this.visualTemplate()}
        <wui-flex flexDirection="column" gap="1">
          <wui-flex justifyContent="space-between">
            <wui-text variant="md-medium" color="primary" lineClamp="1">${this.name}</wui-text>
            ${a?c.c`
                  <wui-text variant="md-medium" color="primary">
                    $${f.f.formatNumberToLocalString(a,3)}
                  </wui-text>
                `:null}
          </wui-flex>
          <wui-flex justifyContent="space-between">
            <wui-text variant="sm-regular" color="secondary" lineClamp="1">${this.symbol}</wui-text>
            ${this.amount?c.c`<wui-text variant="sm-regular" color="secondary">
                  ${f.f.formatNumberToLocalString(this.amount,5)}
                </wui-text>`:null}
          </wui-flex>
        </wui-flex>
      </wui-flex>
    `}visualTemplate(){return this.imageError?c.c`<wui-flex class="token-item-image-placeholder">
        <wui-icon name="image" color="inherit"></wui-icon>
      </wui-flex>`:this.imageSrc?c.c`<wui-image
        width="40"
        height="40"
        src=${this.imageSrc}
        @onLoadError=${this.imageLoadError}
      ></wui-image>`:null}imageLoadError(){this.imageError=!0}};S.styles=[P.e,P.j,Q],R([(0,d.f)()],S.prototype,"imageSrc",void 0),R([(0,d.f)()],S.prototype,"name",void 0),R([(0,d.f)()],S.prototype,"symbol",void 0),R([(0,d.f)()],S.prototype,"price",void 0),R([(0,d.f)()],S.prototype,"amount",void 0),R([(0,e.f)()],S.prototype,"visible",void 0),R([(0,e.f)()],S.prototype,"imageError",void 0),S=R([(0,n.f)("wui-token-list-item")],S);var T=b;a.i(864576);let U=r.m`
  :host {
    width: 100%;
  }

  :host > wui-flex {
    cursor: pointer;
    height: 100%;
    width: 100%;
    display: flex;
    column-gap: ${({spacing:a})=>a["3"]};
    padding: ${({spacing:a})=>a["2"]};
    padding-right: ${({spacing:a})=>a["4"]};
  }

  wui-flex {
    display: flex;
    flex: 1;
  }
`,V=class extends T.f{render(){return c.c`
      <wui-flex alignItems="center">
        <wui-shimmer width="40px" height="40px"></wui-shimmer>
        <wui-flex flexDirection="column" gap="1">
          <wui-shimmer width="72px" height="16px" borderRadius="4xs"></wui-shimmer>
          <wui-shimmer width="148px" height="14px" borderRadius="4xs"></wui-shimmer>
        </wui-flex>
        <wui-flex flexDirection="column" gap="1" alignItems="flex-end">
          <wui-shimmer width="24px" height="12px" borderRadius="4xs"></wui-shimmer>
          <wui-shimmer width="32px" height="12px" borderRadius="4xs"></wui-shimmer>
        </wui-flex>
      </wui-flex>
    `}};V.styles=[P.e,U],V=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,n.f)("wui-token-list-item-loader")],V);let W=r.m`
  :host {
    --tokens-scroll--top-opacity: 0;
    --tokens-scroll--bottom-opacity: 1;
    --suggested-tokens-scroll--left-opacity: 0;
    --suggested-tokens-scroll--right-opacity: 1;
  }

  :host > wui-flex:first-child {
    overflow-y: hidden;
    overflow-x: hidden;
    scrollbar-width: none;
    scrollbar-height: none;
  }

  :host > wui-flex:first-child::-webkit-scrollbar {
    display: none;
  }

  wui-loading-hexagon {
    position: absolute;
  }

  .suggested-tokens-container {
    overflow-x: auto;
    mask-image: linear-gradient(
      to right,
      rgba(0, 0, 0, calc(1 - var(--suggested-tokens-scroll--left-opacity))) 0px,
      rgba(200, 200, 200, calc(1 - var(--suggested-tokens-scroll--left-opacity))) 1px,
      black 50px,
      black 90px,
      black calc(100% - 90px),
      black calc(100% - 50px),
      rgba(155, 155, 155, calc(1 - var(--suggested-tokens-scroll--right-opacity))) calc(100% - 1px),
      rgba(0, 0, 0, calc(1 - var(--suggested-tokens-scroll--right-opacity))) 100%
    );
  }

  .suggested-tokens-container::-webkit-scrollbar {
    display: none;
  }

  .tokens-container {
    border-top: 1px solid ${({tokens:a})=>a.core.glass010};
    height: 100%;
    max-height: 390px;
  }

  .tokens {
    width: 100%;
    overflow-y: auto;
    mask-image: linear-gradient(
      to bottom,
      rgba(0, 0, 0, calc(1 - var(--tokens-scroll--top-opacity))) 0px,
      rgba(200, 200, 200, calc(1 - var(--tokens-scroll--top-opacity))) 1px,
      black 50px,
      black 90px,
      black calc(100% - 90px),
      black calc(100% - 50px),
      rgba(155, 155, 155, calc(1 - var(--tokens-scroll--bottom-opacity))) calc(100% - 1px),
      rgba(0, 0, 0, calc(1 - var(--tokens-scroll--bottom-opacity))) 100%
    );
  }

  .network-search-input,
  .select-network-button {
    height: 40px;
  }

  .select-network-button {
    border: none;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: ${({spacing:a})=>a["2"]};
    box-shadow: inset 0 0 0 1px ${({tokens:a})=>a.core.glass010};
    background-color: transparent;
    border-radius: ${({borderRadius:a})=>a["3"]};
    padding: ${({spacing:a})=>a["2"]};
    align-items: center;
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color;
  }

  .select-network-button:hover {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  .select-network-button > wui-image {
    width: 26px;
    height: 26px;
    border-radius: ${({borderRadius:a})=>a["4"]};
    box-shadow: inset 0 0 0 1px ${({tokens:a})=>a.core.glass010};
  }
`;var X=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let Y=class extends M.f{constructor(){super(),this.unsubscribe=[],this.targetToken=k.f.state.data?.target,this.sourceToken=l.f.state.sourceToken,this.sourceTokenAmount=l.f.state.sourceTokenAmount,this.toToken=l.f.state.toToken,this.myTokensWithBalance=l.f.state.myTokensWithBalance,this.popularTokens=l.f.state.popularTokens,this.suggestedTokens=l.f.state.suggestedTokens,this.tokensLoading=l.f.state.tokensLoading,this.searchValue="",this.unsubscribe.push(l.f.subscribe(a=>{this.sourceToken=a.sourceToken,this.toToken=a.toToken,this.myTokensWithBalance=a.myTokensWithBalance,this.popularTokens=a.popularTokens,this.suggestedTokens=a.suggestedTokens,this.tokensLoading=a.tokensLoading}))}async firstUpdated(){await l.f.getTokenList()}updated(){let a=this.renderRoot?.querySelector(".suggested-tokens-container");a?.addEventListener("scroll",this.handleSuggestedTokensScroll.bind(this));let b=this.renderRoot?.querySelector(".tokens");b?.addEventListener("scroll",this.handleTokenListScroll.bind(this))}disconnectedCallback(){super.disconnectedCallback();let a=this.renderRoot?.querySelector(".suggested-tokens-container"),b=this.renderRoot?.querySelector(".tokens");a?.removeEventListener("scroll",this.handleSuggestedTokensScroll.bind(this)),b?.removeEventListener("scroll",this.handleTokenListScroll.bind(this)),clearInterval(this.interval)}render(){return c.c`
      <wui-flex flexDirection="column" gap="3">
        ${this.templateSearchInput()} ${this.templateSuggestedTokens()} ${this.templateTokens()}
      </wui-flex>
    `}onSelectToken(a){"sourceToken"===this.targetToken?l.f.setSourceToken(a):(l.f.setToToken(a),this.sourceToken&&this.sourceTokenAmount&&l.f.swapTokens()),k.f.goBack()}templateSearchInput(){return c.c`
      <wui-flex .padding=${["1","3","0","3"]} gap="2">
        <wui-input-text
          data-testid="swap-select-token-search-input"
          class="network-search-input"
          size="sm"
          placeholder="Search token"
          icon="search"
          .value=${this.searchValue}
          @inputChange=${this.onSearchInputChange.bind(this)}
        ></wui-input-text>
      </wui-flex>
    `}templateMyTokens(){let a=this.myTokensWithBalance?Object.values(this.myTokensWithBalance):[],b=this.filterTokensWithText(a,this.searchValue);return b?.length>0?c.c`<wui-flex justifyContent="flex-start" padding="2">
          <wui-text variant="md-medium" color="secondary">Your tokens</wui-text>
        </wui-flex>
        ${b.map(a=>{let b=a.symbol===this.sourceToken?.symbol||a.symbol===this.toToken?.symbol;return c.c`
            <wui-token-list-item
              data-testid="swap-select-token-item-${a.symbol}"
              name=${a.name}
              ?disabled=${b}
              symbol=${a.symbol}
              price=${a?.price}
              amount=${a?.quantity?.numeric}
              imageSrc=${a.logoUri}
              @click=${()=>{b||this.onSelectToken(a)}}
            >
            </wui-token-list-item>
          `})}`:null}templateAllTokens(){let a=this.popularTokens?this.popularTokens:[],b=this.filterTokensWithText(a,this.searchValue);return this.tokensLoading?c.c`
        <wui-token-list-item-loader></wui-token-list-item-loader>
        <wui-token-list-item-loader></wui-token-list-item-loader>
        <wui-token-list-item-loader></wui-token-list-item-loader>
        <wui-token-list-item-loader></wui-token-list-item-loader>
        <wui-token-list-item-loader></wui-token-list-item-loader>
      `:b?.length>0?c.c`
        ${b.map(a=>c.c`
            <wui-token-list-item
              data-testid="swap-select-token-item-${a.symbol}"
              name=${a.name}
              symbol=${a.symbol}
              imageSrc=${a.logoUri}
              @click=${()=>this.onSelectToken(a)}
            >
            </wui-token-list-item>
          `)}
      `:null}templateTokens(){return c.c`
      <wui-flex class="tokens-container">
        <wui-flex class="tokens" .padding=${["0","2","2","2"]} flexDirection="column">
          ${this.templateMyTokens()}
          <wui-flex justifyContent="flex-start" padding="3">
            <wui-text variant="md-medium" color="secondary">Tokens</wui-text>
          </wui-flex>
          ${this.templateAllTokens()}
        </wui-flex>
      </wui-flex>
    `}templateSuggestedTokens(){let a=this.suggestedTokens?this.suggestedTokens.slice(0,8):null;return this.tokensLoading?c.c`
        <wui-flex
          class="suggested-tokens-container"
          .padding=${["0","3","0","3"]}
          gap="2"
        >
          <wui-token-button loading></wui-token-button>
          <wui-token-button loading></wui-token-button>
          <wui-token-button loading></wui-token-button>
          <wui-token-button loading></wui-token-button>
          <wui-token-button loading></wui-token-button>
        </wui-flex>
      `:a?c.c`
      <wui-flex
        class="suggested-tokens-container"
        .padding=${["0","3","0","3"]}
        gap="2"
      >
        ${a.map(a=>c.c`
            <wui-token-button
              text=${a.symbol}
              imageSrc=${a.logoUri}
              @click=${()=>this.onSelectToken(a)}
            >
            </wui-token-button>
          `)}
      </wui-flex>
    `:null}onSearchInputChange(a){this.searchValue=a.detail}handleSuggestedTokensScroll(){let a=this.renderRoot?.querySelector(".suggested-tokens-container");a&&(a.style.setProperty("--suggested-tokens-scroll--left-opacity",N.f.interpolate([0,100],[0,1],a.scrollLeft).toString()),a.style.setProperty("--suggested-tokens-scroll--right-opacity",N.f.interpolate([0,100],[0,1],a.scrollWidth-a.scrollLeft-a.offsetWidth).toString()))}handleTokenListScroll(){let a=this.renderRoot?.querySelector(".tokens");a&&(a.style.setProperty("--tokens-scroll--top-opacity",N.f.interpolate([0,100],[0,1],a.scrollTop).toString()),a.style.setProperty("--tokens-scroll--bottom-opacity",N.f.interpolate([0,100],[0,1],a.scrollHeight-a.scrollTop-a.offsetHeight).toString()))}filterTokensWithText(a,b){return a.filter(a=>`${a.symbol} ${a.name} ${a.address}`.toLowerCase().includes(b.toLowerCase())).sort((a,c)=>{let d=`${a.symbol} ${a.name} ${a.address}`.toLowerCase(),e=`${c.symbol} ${c.name} ${c.address}`.toLowerCase();return d.indexOf(b.toLowerCase())-e.indexOf(b.toLowerCase())})}};Y.styles=W,X([(0,e.f)()],Y.prototype,"interval",void 0),X([(0,e.f)()],Y.prototype,"targetToken",void 0),X([(0,e.f)()],Y.prototype,"sourceToken",void 0),X([(0,e.f)()],Y.prototype,"sourceTokenAmount",void 0),X([(0,e.f)()],Y.prototype,"toToken",void 0),X([(0,e.f)()],Y.prototype,"myTokensWithBalance",void 0),X([(0,e.f)()],Y.prototype,"popularTokens",void 0),X([(0,e.f)()],Y.prototype,"suggestedTokens",void 0),X([(0,e.f)()],Y.prototype,"tokensLoading",void 0),X([(0,e.f)()],Y.prototype,"searchValue",void 0),Y=X([(0,n.f)("w3m-swap-select-token-view")],Y),a.s(["W3mSwapSelectTokenView",0,Y],50336),a.i(169077),a.i(292114),a.i(50336),a.s(["W3mSwapPreviewView",0,L,"W3mSwapSelectTokenView",0,Y,"W3mSwapView",0,H],461029)}]);