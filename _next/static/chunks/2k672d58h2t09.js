(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,193801,a=>{"use strict";a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(56350),e=a.i(675457),f=a.i(436220),g=a.i(960398),h=a.i(971080),i=a.i(360334),j=a.i(227302),k=a.i(803468),l=a.i(221728),m=a.i(194712),n=a.i(811424),o=a.i(47755),p=a.i(518887);a.i(404041);var q=a.i(645975);a.i(534420),a.i(62238),a.i(746650),a.i(79929);var r=b,s=a.i(120119);a.i(684326);var t=a.i(765090);a.i(443452),a.i(249536);var u=a.i(162611);let v=u.m`
  :host {
    width: 100%;
    height: 100px;
    border-radius: ${({borderRadius:a})=>a["5"]};
    border: 1px solid ${({tokens:a})=>a.theme.foregroundPrimary};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-1"]};
    will-change: background-color;
    position: relative;
  }

  :host(:hover) {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  wui-flex {
    width: 100%;
    height: fit-content;
  }

  wui-button {
    display: ruby;
    color: ${({tokens:a})=>a.theme.textPrimary};
    margin: 0 ${({spacing:a})=>a["2"]};
  }

  .instruction {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 2;
  }

  .paste {
    display: inline-flex;
  }

  textarea {
    background: transparent;
    width: 100%;
    font-family: ${({fontFamily:a})=>a.regular};
    font-style: normal;
    font-size: ${({textSize:a})=>a.large};
    font-weight: ${({fontWeight:a})=>a.regular};
    line-height: ${({typography:a})=>a["lg-regular"].lineHeight};
    letter-spacing: ${({typography:a})=>a["lg-regular"].letterSpacing};
    color: ${({tokens:a})=>a.theme.textPrimary};
    caret-color: ${({tokens:a})=>a.core.backgroundAccentPrimary};
    box-sizing: border-box;
    -webkit-appearance: none;
    -moz-appearance: textfield;
    padding: 0px;
    border: none;
    outline: none;
    appearance: none;
    resize: none;
    overflow: hidden;
  }
`;var w=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let x=class extends r.f{constructor(){super(...arguments),this.inputElementRef=(0,t.J)(),this.instructionElementRef=(0,t.J)(),this.readOnly=!1,this.instructionHidden=!!this.value,this.pasting=!1,this.onDebouncedSearch=j.f.debounce(async a=>{if(!a.length)return void this.setReceiverAddress("");let b=g.f.state.activeChain;if(j.f.isAddress(a,b))return void this.setReceiverAddress(a);try{let b=await h.f.getEnsAddress(a);if(b){m.f.setReceiverProfileName(a),m.f.setReceiverAddress(b);let c=await h.f.getEnsAvatar(a);m.f.setReceiverProfileImageUrl(c||void 0)}}catch(b){this.setReceiverAddress(a)}finally{m.f.setLoading(!1)}})}firstUpdated(){this.value&&(this.instructionHidden=!0),this.checkHidden()}render(){return this.readOnly?c.c` <wui-flex
        flexDirection="column"
        justifyContent="center"
        gap="01"
        .padding=${["8","4","5","4"]}
      >
        <textarea
          spellcheck="false"
          ?disabled=${!0}
          autocomplete="off"
          .value=${this.value??""}
        ></textarea>
      </wui-flex>`:c.c` <wui-flex
      @click=${this.onBoxClick.bind(this)}
      flexDirection="column"
      justifyContent="center"
      gap="01"
      .padding=${["8","4","5","4"]}
    >
      <wui-text
        ${(0,t.C)(this.instructionElementRef)}
        class="instruction"
        color="secondary"
        variant="md-medium"
      >
        Type or
        <wui-button
          class="paste"
          size="md"
          variant="neutral-secondary"
          iconLeft="copy"
          @click=${this.onPasteClick.bind(this)}
        >
          <wui-icon size="sm" color="inherit" slot="iconLeft" name="copy"></wui-icon>
          Paste
        </wui-button>
        address
      </wui-text>
      <textarea
        spellcheck="false"
        ?disabled=${!this.instructionHidden}
        ${(0,t.C)(this.inputElementRef)}
        @input=${this.onInputChange.bind(this)}
        @blur=${this.onBlur.bind(this)}
        .value=${this.value??""}
        autocomplete="off"
      ></textarea>
    </wui-flex>`}async focusInput(){this.instructionElementRef.value&&(this.instructionHidden=!0,await this.toggleInstructionFocus(!1),this.instructionElementRef.value.style.pointerEvents="none",this.inputElementRef.value?.focus(),this.inputElementRef.value&&(this.inputElementRef.value.selectionStart=this.inputElementRef.value.selectionEnd=this.inputElementRef.value.value.length))}async focusInstruction(){this.instructionElementRef.value&&(this.instructionHidden=!1,await this.toggleInstructionFocus(!0),this.instructionElementRef.value.style.pointerEvents="auto",this.inputElementRef.value?.blur())}async toggleInstructionFocus(a){this.instructionElementRef.value&&await this.instructionElementRef.value.animate([{opacity:+!a},{opacity:+!!a}],{duration:100,easing:"ease",fill:"forwards"}).finished}onBoxClick(){this.value||this.instructionHidden||this.focusInput()}onBlur(){this.value||!this.instructionHidden||this.pasting||this.focusInstruction()}checkHidden(){this.instructionHidden&&this.focusInput()}async onPasteClick(){this.pasting=!0;let a=await navigator.clipboard.readText();m.f.setReceiverAddress(a),this.focusInput()}onInputChange(a){let b=a.target;this.pasting=!1,this.value=a.target?.value,b.value&&!this.instructionHidden&&this.focusInput(),m.f.setLoading(!0),this.onDebouncedSearch(b.value)}setReceiverAddress(a){m.f.setReceiverAddress(a),m.f.setReceiverProfileName(void 0),m.f.setReceiverProfileImageUrl(void 0),m.f.setLoading(!1)}};x.styles=v,w([(0,s.f)()],x.prototype,"value",void 0),w([(0,s.f)({type:Boolean})],x.prototype,"readOnly",void 0),w([(0,d.f)()],x.prototype,"instructionHidden",void 0),w([(0,d.f)()],x.prototype,"pasting",void 0),x=w([(0,q.f)("w3m-input-address")],x);var y=b,z=a.i(112699);a.i(538822),a.i(210380),a.i(497521);let A=u.m`
  :host {
    width: 100%;
    height: 100px;
    border-radius: ${({borderRadius:a})=>a["5"]};
    border: 1px solid ${({tokens:a})=>a.theme.foregroundPrimary};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-1"]};
    will-change: background-color;
    transition: all ${({easings:a})=>a["ease-out-power-1"]}
      ${({durations:a})=>a.lg};
  }

  :host(:hover) {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  wui-flex {
    width: 100%;
    height: fit-content;
  }

  wui-button {
    width: 100%;
    display: flex;
    justify-content: flex-end;
  }

  wui-input-amount {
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

  .totalValue {
    width: 100%;
  }
`;var B=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let C=class extends y.f{constructor(){super(...arguments),this.readOnly=!1,this.isInsufficientBalance=!1}render(){let a=this.readOnly||!this.token;return c.c` <wui-flex
      flexDirection="column"
      gap="01"
      .padding=${["5","3","4","3"]}
    >
      <wui-flex alignItems="center">
        <wui-input-amount
          @inputChange=${this.onInputChange.bind(this)}
          ?disabled=${a}
          .value=${this.sendTokenAmount??""}
          ?error=${!!this.isInsufficientBalance}
        ></wui-input-amount>
        ${this.buttonTemplate()}
      </wui-flex>
      ${this.bottomTemplate()}
    </wui-flex>`}buttonTemplate(){return this.token?c.c`<wui-token-button
        text=${this.token.symbol}
        imageSrc=${this.token.iconUrl}
        @click=${this.handleSelectButtonClick.bind(this)}
      >
      </wui-token-button>`:c.c`<wui-button
      size="md"
      variant="neutral-secondary"
      @click=${this.handleSelectButtonClick.bind(this)}
      >Select token</wui-button
    >`}handleSelectButtonClick(){this.readOnly||l.f.push("WalletSendSelectToken")}sendValueTemplate(){if(!this.readOnly&&this.token&&this.sendTokenAmount){let a=this.token.price*Number(this.sendTokenAmount);return c.c`<wui-text class="totalValue" variant="sm-regular" color="secondary"
        >${a?`$${e.f.formatNumberToLocalString(a,2)}`:"Incorrect value"}</wui-text
      >`}return null}maxAmountTemplate(){return this.token?c.c` <wui-text variant="sm-regular" color="secondary">
        ${z.f.roundNumber(Number(this.token.quantity.numeric),6,5)}
      </wui-text>`:null}actionTemplate(){return this.token?c.c`<wui-link @click=${this.onMaxClick.bind(this)}>Max</wui-link>`:null}bottomTemplate(){return this.readOnly?null:c.c`<wui-flex alignItems="center" justifyContent="space-between">
      ${this.sendValueTemplate()}
      <wui-flex alignItems="center" gap="01" justifyContent="flex-end">
        ${this.maxAmountTemplate()} ${this.actionTemplate()}
      </wui-flex>
    </wui-flex>`}onInputChange(a){m.f.setTokenAmount(String(a.detail))}onMaxClick(){if(this.token){let a=Number(this.token.quantity.decimals),b=e.f.bigNumber(this.token.quantity.numeric);if(!this.token.address&&this.gasPrice){let c=65000n*BigInt(this.gasPrice),d=e.f.bigNumber(c.toString()).div(e.f.bigNumber(10).pow(a)),f=b.minus(d);m.f.setTokenAmount(f.gt(0)?f.toFixed(a,0):"0")}else m.f.setTokenAmount(b.toFixed(a,0))}}};C.styles=A,B([(0,s.f)({type:Object})],C.prototype,"token",void 0),B([(0,s.f)({type:Boolean})],C.prototype,"readOnly",void 0),B([(0,s.f)({type:String})],C.prototype,"sendTokenAmount",void 0),B([(0,s.f)({type:Boolean})],C.prototype,"isInsufficientBalance",void 0),B([(0,s.f)({type:String})],C.prototype,"gasPrice",void 0),C=B([(0,q.f)("w3m-input-token")],C);let D=u.m`
  :host {
    display: block;
  }

  wui-flex {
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

  wui-button {
    --local-border-radius: ${({borderRadius:a})=>a["4"]} !important;
  }

  .inputContainer {
    height: fit-content;
  }
`;var E=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let F="Insufficient Funds",G="Preview Send",H=class extends b.f{constructor(){super(),this.unsubscribe=[],this.isTryingToChooseDifferentWallet=!1,this.token=m.f.state.token,this.sendTokenAmount=m.f.state.sendTokenAmount,this.receiverAddress=m.f.state.receiverAddress,this.receiverProfileName=m.f.state.receiverProfileName,this.loading=m.f.state.loading,this.params=l.f.state.data?.send,this.caipAddress=g.f.getAccountData()?.caipAddress,this.disconnecting=!1,this.gasFee=o.f.state.gasFee,this.token&&!this.params&&(this.fetchBalances(),this.fetchNetworkPrice());let a=g.f.subscribeKey("activeCaipAddress",b=>{!b&&this.isTryingToChooseDifferentWallet&&(this.isTryingToChooseDifferentWallet=!1,k.f.open({view:"Connect",data:{redirectView:"WalletSend"}}).catch(()=>null),a())});this.unsubscribe.push(g.f.subscribeAccountStateProp("caipAddress",a=>{this.caipAddress=a}),m.f.subscribe(a=>{this.token=a.token,this.sendTokenAmount=a.sendTokenAmount,this.receiverAddress=a.receiverAddress,this.receiverProfileName=a.receiverProfileName,this.loading=a.loading}),o.f.subscribeKey("gasFee",a=>{this.gasFee=a}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}async firstUpdated(){await this.handleSendParameters()}render(){let a=this.getMessage(),b=!!this.params;return c.c` <wui-flex flexDirection="column" .padding=${["0","4","4","4"]}>
      <wui-flex class="inputContainer" gap="2" flexDirection="column">
        <w3m-input-token
          .token=${this.token}
          .sendTokenAmount=${this.sendTokenAmount}
          .gasPrice=${this.gasFee}
          ?readOnly=${b}
          ?isInsufficientBalance=${a===F}
        ></w3m-input-token>
        <wui-icon-box size="md" variant="secondary" icon="arrowBottom"></wui-icon-box>
        <w3m-input-address
          ?readOnly=${b}
          .value=${this.receiverProfileName?this.receiverProfileName:this.receiverAddress}
        ></w3m-input-address>
      </wui-flex>
      ${this.buttonTemplate(a)}
    </wui-flex>`}async fetchBalances(){await m.f.fetchTokenBalance(),m.f.fetchNetworkBalance()}async fetchNetworkPrice(){await o.f.getNetworkTokenPrice(),await o.f.getInitialGasPrice()}onButtonClick(){l.f.push("WalletSendPreview",{send:this.params})}onFundWalletClick(){l.f.push("FundWallet",{redirectView:"WalletSend"})}async onConnectDifferentWalletClick(){try{this.isTryingToChooseDifferentWallet=!0,this.disconnecting=!0,await h.f.disconnect()}finally{this.disconnecting=!1}}getMessage(){return this.token?this.sendTokenAmount?this.token.price&&!(Number(this.sendTokenAmount)*this.token.price)?"Incorrect Value":e.f.bigNumber(this.sendTokenAmount).gt(this.token.quantity.numeric)?F:this.receiverAddress?j.f.isAddress(this.receiverAddress,g.f.state.activeChain)?G:"Invalid Address":"Add Address":"Add Amount":"Select Token"}buttonTemplate(a){let b=!a.startsWith(G),d=a===F,e=!!this.params;return d&&!e?c.c`
        <wui-flex .margin=${["4","0","0","0"]} flexDirection="column" gap="4">
          <wui-button
            @click=${this.onFundWalletClick.bind(this)}
            size="lg"
            variant="accent-secondary"
            fullWidth
          >
            Fund Wallet
          </wui-button>

          <wui-separator data-testid="wui-separator" text="or"></wui-separator>

          <wui-button
            @click=${this.onConnectDifferentWalletClick.bind(this)}
            size="lg"
            variant="neutral-secondary"
            fullWidth
            ?loading=${this.disconnecting}
          >
            Connect a different wallet
          </wui-button>
        </wui-flex>
      `:c.c`<wui-flex .margin=${["4","0","0","0"]}>
      <wui-button
        @click=${this.onButtonClick.bind(this)}
        ?disabled=${b}
        size="lg"
        variant="accent-primary"
        ?loading=${this.loading}
        fullWidth
      >
        ${a}
      </wui-button>
    </wui-flex>`}async handleSendParameters(){if(this.loading=!0,!this.params){this.loading=!1;return}let a=Number(this.params.amount);if(isNaN(a)){n.f.showError("Invalid amount"),this.loading=!1;return}let{namespace:b,chainId:c,assetAddress:d}=this.params;if(!i.W.SEND_PARAMS_SUPPORTED_CHAINS.includes(b)){n.f.showError(`Chain "${b}" is not supported for send parameters`),this.loading=!1;return}let e=g.f.getCaipNetworkById(c,b);if(!e){n.f.showError(`Network with id "${c}" not found`),this.loading=!1;return}try{let{balance:b,name:c,symbol:g,decimals:h}=await p.f.fetchERC20Balance({caipAddress:this.caipAddress,assetAddress:d,caipNetwork:e});if(!c||!g||!h||!b)return void n.f.showError("Token not found");m.f.setToken({name:c,symbol:g,chainId:e.id.toString(),address:`${e.chainNamespace}:${e.id}:${d}`,value:0,price:0,quantity:{decimals:h.toString(),numeric:b.toString()},iconUrl:f.f.getTokenImage(g)??""}),m.f.setTokenAmount(String(a)),m.f.setReceiverAddress(this.params.to)}catch(a){console.error("Failed to load token information:",a),n.f.showError("Failed to load token information")}finally{this.loading=!1}}};H.styles=D,E([(0,d.f)()],H.prototype,"token",void 0),E([(0,d.f)()],H.prototype,"sendTokenAmount",void 0),E([(0,d.f)()],H.prototype,"receiverAddress",void 0),E([(0,d.f)()],H.prototype,"receiverProfileName",void 0),E([(0,d.f)()],H.prototype,"loading",void 0),E([(0,d.f)()],H.prototype,"params",void 0),E([(0,d.f)()],H.prototype,"caipAddress",void 0),E([(0,d.f)()],H.prototype,"disconnecting",void 0),E([(0,d.f)()],H.prototype,"gasFee",void 0),H=E([(0,q.f)("w3m-wallet-send-view")],H),a.s(["W3mWalletSendView",0,H],358835);var I=b;a.i(6957),a.i(923838);let J=u.m`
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
`;var K=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let L=class extends I.f{constructor(){super(),this.unsubscribe=[],this.tokenBalances=m.f.state.tokenBalances,this.search="",this.onDebouncedSearch=j.f.debounce(a=>{this.search=a}),this.fetchBalancesAndNetworkPrice(),this.unsubscribe.push(m.f.subscribe(a=>{this.tokenBalances=a.tokenBalances}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`
      <wui-flex flexDirection="column">
        ${this.templateSearchInput()} <wui-separator></wui-separator> ${this.templateTokens()}
      </wui-flex>
    `}async fetchBalancesAndNetworkPrice(){this.tokenBalances&&this.tokenBalances?.length!==0||(await this.fetchBalances(),await this.fetchNetworkPrice())}async fetchBalances(){await m.f.fetchTokenBalance(),m.f.fetchNetworkBalance()}async fetchNetworkPrice(){await o.f.getNetworkTokenPrice()}templateSearchInput(){return c.c`
      <wui-flex gap="2" padding="3">
        <wui-input-text
          @inputChange=${this.onInputChange.bind(this)}
          class="network-search-input"
          size="sm"
          placeholder="Search token"
          icon="search"
        ></wui-input-text>
      </wui-flex>
    `}templateTokens(){return this.tokens=this.tokenBalances?.filter(a=>a.chainId===g.f.state.activeCaipNetwork?.caipNetworkId),this.search?this.filteredTokens=this.tokenBalances?.filter(a=>a.name.toLowerCase().includes(this.search.toLowerCase())):this.filteredTokens=this.tokens,c.c`
      <wui-flex
        class="contentContainer"
        flexDirection="column"
        .padding=${["0","3","0","3"]}
      >
        <wui-flex justifyContent="flex-start" .padding=${["4","3","3","3"]}>
          <wui-text variant="md-medium" color="secondary">Your tokens</wui-text>
        </wui-flex>
        <wui-flex flexDirection="column" gap="2">
          ${this.filteredTokens&&this.filteredTokens.length>0?this.filteredTokens.map(a=>c.c`<wui-list-token
                    @click=${this.handleTokenClick.bind(this,a)}
                    ?clickable=${!0}
                    tokenName=${a.name}
                    tokenImageUrl=${a.iconUrl}
                    tokenAmount=${a.quantity.numeric}
                    tokenValue=${a.value}
                    tokenCurrency=${a.symbol}
                  ></wui-list-token>`):c.c`<wui-flex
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
                  flexDirection="column"
                >
                  <wui-text variant="lg-medium" align="center" color="primary">
                    No tokens found
                  </wui-text>
                  <wui-text variant="lg-regular" align="center" color="secondary">
                    Your tokens will appear here
                  </wui-text>
                </wui-flex>
                <wui-link @click=${this.onBuyClick.bind(this)}>Buy</wui-link>
              </wui-flex>`}
        </wui-flex>
      </wui-flex>
    `}onBuyClick(){l.f.push("OnRampProviders")}onInputChange(a){this.onDebouncedSearch(a.detail)}handleTokenClick(a){m.f.setToken(a),m.f.setTokenAmount(void 0),l.f.goBack()}};L.styles=J,K([(0,d.f)()],L.prototype,"tokenBalances",void 0),K([(0,d.f)()],L.prototype,"tokens",void 0),K([(0,d.f)()],L.prototype,"filteredTokens",void 0),K([(0,d.f)()],L.prototype,"search",void 0),L=K([(0,q.f)("w3m-wallet-send-select-token-view")],L),a.s(["W3mSendSelectTokenView",0,L],735989);var M=b,N=a.i(683075),O=a.i(592279),P=a.i(653157),Q=b;a.i(852634),a.i(864380),a.i(839009),a.i(73944);var R=a.i(459088);a.i(221803);let S=u.m`
  :host {
    height: 32px;
    display: flex;
    align-items: center;
    gap: ${({spacing:a})=>a[1]};
    border-radius: ${({borderRadius:a})=>a[32]};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    padding: ${({spacing:a})=>a[1]};
    padding-left: ${({spacing:a})=>a[2]};
  }

  wui-avatar,
  wui-image {
    width: 24px;
    height: 24px;
    border-radius: ${({borderRadius:a})=>a[16]};
  }

  wui-icon {
    border-radius: ${({borderRadius:a})=>a[16]};
  }
`;var T=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let U=class extends Q.f{constructor(){super(...arguments),this.text=""}render(){return c.c`<wui-text variant="lg-regular" color="primary">${this.text}</wui-text>
      ${this.imageTemplate()}`}imageTemplate(){return this.address?c.c`<wui-avatar address=${this.address} .imageSrc=${this.imageSrc}></wui-avatar>`:this.imageSrc?c.c`<wui-image src=${this.imageSrc}></wui-image>`:c.c`<wui-icon size="lg" color="inverse" name="networkPlaceholder"></wui-icon>`}};U.styles=[R.e,R.j,S],T([(0,s.f)({type:String})],U.prototype,"text",void 0),T([(0,s.f)({type:String})],U.prototype,"address",void 0),T([(0,s.f)({type:String})],U.prototype,"imageSrc",void 0),U=T([(0,q.f)("wui-preview-item")],U);var V=b;a.i(234051);var W=a.i(829389),X=b;let Y=u.m`
  :host {
    display: flex;
    padding: ${({spacing:a})=>a[4]} ${({spacing:a})=>a[3]};
    width: 100%;
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[4]};
  }

  wui-image {
    width: 20px;
    height: 20px;
    border-radius: ${({borderRadius:a})=>a[16]};
  }

  wui-icon {
    width: 20px;
    height: 20px;
  }
`;var Z=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let $=class extends X.f{constructor(){super(...arguments),this.imageSrc=void 0,this.textTitle="",this.textValue=void 0}render(){return c.c`
      <wui-flex justifyContent="space-between" alignItems="center">
        <wui-text variant="lg-regular" color="primary"> ${this.textTitle} </wui-text>
        ${this.templateContent()}
      </wui-flex>
    `}templateContent(){return this.imageSrc?c.c`<wui-image src=${this.imageSrc} alt=${this.textTitle}></wui-image>`:this.textValue?c.c` <wui-text variant="md-regular" color="secondary"> ${this.textValue} </wui-text>`:c.c`<wui-icon size="inherit" color="default" name="networkPlaceholder"></wui-icon>`}};$.styles=[R.e,R.j,Y],Z([(0,s.f)()],$.prototype,"imageSrc",void 0),Z([(0,s.f)()],$.prototype,"textTitle",void 0),Z([(0,s.f)()],$.prototype,"textValue",void 0),$=Z([(0,q.f)("wui-list-content")],$);let _=u.m`
  :host {
    display: flex;
    width: auto;
    flex-direction: column;
    gap: ${({spacing:a})=>a["1"]};
    border-radius: ${({borderRadius:a})=>a["5"]};
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    padding: ${({spacing:a})=>a["3"]} ${({spacing:a})=>a["2"]}
      ${({spacing:a})=>a["2"]} ${({spacing:a})=>a["2"]};
  }

  wui-list-content {
    width: -webkit-fill-available !important;
  }

  wui-text {
    padding: 0 ${({spacing:a})=>a["2"]};
  }

  wui-flex {
    margin-top: ${({spacing:a})=>a["2"]};
  }

  .network {
    cursor: pointer;
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-1"]};
    will-change: background-color;
  }

  .network:focus-visible {
    border: 1px solid ${({tokens:a})=>a.core.textAccentPrimary};
    background-color: ${({tokens:a})=>a.core.glass010};
    -webkit-box-shadow: 0px 0px 0px 4px ${({tokens:a})=>a.core.foregroundAccent010};
    -moz-box-shadow: 0px 0px 0px 4px ${({tokens:a})=>a.core.foregroundAccent010};
    box-shadow: 0px 0px 0px 4px ${({tokens:a})=>a.core.foregroundAccent010};
  }

  .network:hover {
    background-color: ${({tokens:a})=>a.core.glass010};
  }

  .network:active {
    background-color: ${({tokens:a})=>a.core.glass010};
  }
`;var aa=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let ab=class extends V.f{constructor(){super(...arguments),this.params=l.f.state.data?.send}render(){return c.c` <wui-text variant="sm-regular" color="secondary">Details</wui-text>
      <wui-flex flexDirection="column" gap="1">
        <wui-list-content
          textTitle="Address"
          textValue=${z.f.getTruncateString({string:this.receiverAddress??"",charsStart:4,charsEnd:4,truncate:"middle"})}
        >
        </wui-list-content>
        ${this.networkTemplate()}
      </wui-flex>`}networkTemplate(){return this.caipNetwork?.name?c.c` <wui-list-content
        @click=${()=>this.onNetworkClick(this.caipNetwork)}
        class="network"
        textTitle="Network"
        imageSrc=${(0,W.f)(f.f.getNetworkImage(this.caipNetwork))}
      ></wui-list-content>`:null}onNetworkClick(a){a&&!this.params&&l.f.push("Networks",{network:a})}};ab.styles=_,aa([(0,s.f)()],ab.prototype,"receiverAddress",void 0),aa([(0,s.f)({type:Object})],ab.prototype,"caipNetwork",void 0),aa([(0,d.f)()],ab.prototype,"params",void 0),ab=aa([(0,q.f)("w3m-wallet-send-details")],ab);let ac=u.m`
  wui-avatar,
  wui-image {
    display: ruby;
    width: 32px;
    height: 32px;
    border-radius: ${({borderRadius:a})=>a["20"]};
  }

  .sendButton {
    width: 70%;
    --local-width: 100% !important;
    --local-border-radius: ${({borderRadius:a})=>a["4"]} !important;
  }

  .cancelButton {
    width: 30%;
    --local-width: 100% !important;
    --local-border-radius: ${({borderRadius:a})=>a["4"]} !important;
  }
`;var ad=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let ae=class extends M.f{constructor(){super(),this.unsubscribe=[],this.token=m.f.state.token,this.sendTokenAmount=m.f.state.sendTokenAmount,this.receiverAddress=m.f.state.receiverAddress,this.receiverProfileName=m.f.state.receiverProfileName,this.receiverProfileImageUrl=m.f.state.receiverProfileImageUrl,this.caipNetwork=g.f.state.activeCaipNetwork,this.loading=m.f.state.loading,this.params=l.f.state.data?.send,this.unsubscribe.push(m.f.subscribe(a=>{this.token=a.token,this.sendTokenAmount=a.sendTokenAmount,this.receiverAddress=a.receiverAddress,this.receiverProfileName=a.receiverProfileName,this.receiverProfileImageUrl=a.receiverProfileImageUrl,this.loading=a.loading}),g.f.subscribeKey("activeCaipNetwork",a=>this.caipNetwork=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c` <wui-flex flexDirection="column" .padding=${["0","4","4","4"]}>
      <wui-flex gap="2" flexDirection="column" .padding=${["0","2","0","2"]}>
        <wui-flex alignItems="center" justifyContent="space-between">
          <wui-flex flexDirection="column" gap="01">
            <wui-text variant="sm-regular" color="secondary">Send</wui-text>
            ${this.sendValueTemplate()}
          </wui-flex>
          <wui-preview-item
            text="${this.sendTokenAmount?z.f.roundNumber(Number(this.sendTokenAmount),6,5):"unknown"} ${this.token?.symbol}"
            .imageSrc=${this.token?.iconUrl}
          ></wui-preview-item>
        </wui-flex>
        <wui-flex>
          <wui-icon color="default" size="md" name="arrowBottom"></wui-icon>
        </wui-flex>
        <wui-flex alignItems="center" justifyContent="space-between">
          <wui-text variant="sm-regular" color="secondary">To</wui-text>
          <wui-preview-item
            text="${this.receiverProfileName?z.f.getTruncateString({string:this.receiverProfileName,charsStart:20,charsEnd:0,truncate:"end"}):z.f.getTruncateString({string:this.receiverAddress?this.receiverAddress:"",charsStart:4,charsEnd:4,truncate:"middle"})}"
            address=${this.receiverAddress??""}
            .imageSrc=${this.receiverProfileImageUrl??void 0}
            .isAddress=${!0}
          ></wui-preview-item>
        </wui-flex>
      </wui-flex>
      <wui-flex flexDirection="column" .padding=${["6","0","0","0"]}>
        <w3m-wallet-send-details
          .caipNetwork=${this.caipNetwork}
          .receiverAddress=${this.receiverAddress}
        ></w3m-wallet-send-details>
        <wui-flex justifyContent="center" gap="1" .padding=${["3","0","0","0"]}>
          <wui-icon size="sm" color="default" name="warningCircle"></wui-icon>
          <wui-text variant="sm-regular" color="secondary">Review transaction carefully</wui-text>
        </wui-flex>
        <wui-flex justifyContent="center" gap="3" .padding=${["4","0","0","0"]}>
          <wui-button
            class="cancelButton"
            @click=${this.onCancelClick.bind(this)}
            size="lg"
            variant="neutral-secondary"
          >
            Cancel
          </wui-button>
          <wui-button
            class="sendButton"
            @click=${this.onSendClick.bind(this)}
            size="lg"
            variant="accent-primary"
            .loading=${this.loading}
          >
            Send
          </wui-button>
        </wui-flex>
      </wui-flex></wui-flex
    >`}sendValueTemplate(){if(!this.params&&this.token&&this.sendTokenAmount){let a=this.token.price*Number(this.sendTokenAmount);return c.c`<wui-text variant="md-regular" color="primary"
        >$${a.toFixed(2)}</wui-text
      >`}return null}async onSendClick(){if(!this.sendTokenAmount||!this.receiverAddress)return void n.f.showError("Please enter a valid amount and receiver address");try{await m.f.sendToken(),this.params?l.f.reset("WalletSendConfirmed"):(n.f.showSuccess("Transaction started"),l.f.replace("Account"))}catch(d){let a="Failed to send transaction",b=d instanceof O.v&&d.originalName===N.Y.PROVIDER_RPC_ERROR_NAME.USER_REJECTED_REQUEST,c=d instanceof O.v&&d.originalName===N.Y.PROVIDER_RPC_ERROR_NAME.SEND_TRANSACTION_ERROR;(b||c)&&(a=d.message),P.f.sendEvent({type:"track",event:b?"SEND_REJECTED":"SEND_ERROR",properties:m.f.getSdkEventProperties(d)}),n.f.showError(a)}}onCancelClick(){l.f.goBack()}};ae.styles=ac,ad([(0,d.f)()],ae.prototype,"token",void 0),ad([(0,d.f)()],ae.prototype,"sendTokenAmount",void 0),ad([(0,d.f)()],ae.prototype,"receiverAddress",void 0),ad([(0,d.f)()],ae.prototype,"receiverProfileName",void 0),ad([(0,d.f)()],ae.prototype,"receiverProfileImageUrl",void 0),ad([(0,d.f)()],ae.prototype,"caipNetwork",void 0),ad([(0,d.f)()],ae.prototype,"loading",void 0),ad([(0,d.f)()],ae.prototype,"params",void 0),ae=ad([(0,q.f)("w3m-wallet-send-preview-view")],ae),a.s(["W3mWalletSendPreviewView",0,ae],336418);var af=b;let ag=u.m`
  .icon-box {
    width: 64px;
    height: 64px;
    border-radius: 16px;
    background-color: ${({spacing:a})=>a[16]};
    border: 8px solid ${({tokens:a})=>a.theme.borderPrimary};
    border-radius: ${({borderRadius:a})=>a.round};
  }
`,ah=class extends af.f{constructor(){super(),this.unsubscribe=[],this.unsubscribe.push()}render(){return c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        gap="4"
        .padding="${["1","3","4","3"]}"
      >
        <wui-flex justifyContent="center" alignItems="center" class="icon-box">
          <wui-icon size="xxl" color="success" name="checkmark"></wui-icon>
        </wui-flex>

        <wui-text variant="h6-medium" color="primary">You successfully sent asset</wui-text>

        <wui-button
          fullWidth
          @click=${this.onCloseClick.bind(this)}
          size="lg"
          variant="neutral-secondary"
        >
          Close
        </wui-button>
      </wui-flex>
    `}onCloseClick(){k.f.close()}};ah.styles=ag,ah=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("w3m-send-confirmed-view")],ah),a.s(["W3mSendConfirmedView",0,ah],647803),a.i(358835),a.i(735989),a.i(336418),a.i(647803),a.s(["W3mSendConfirmedView",0,ah,"W3mSendSelectTokenView",0,L,"W3mWalletSendPreviewView",0,ae,"W3mWalletSendView",0,H],193801)}]);