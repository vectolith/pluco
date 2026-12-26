(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,851887,a=>{var b=a.i(365801),c=a.i(742710),d=a.i(401564),e=a.i(592279),f=a.i(82283);let g=(0,b.s)({message:"",variant:"info",open:!1}),h=(0,e.O)({state:g,subscribeKey:(a,b)=>(0,c.T)(g,a,b),open(a,b){let{debug:c}=f.f.state,{code:e,displayMessage:h,debugMessage:i}=a;if(h&&c&&(g.message=h,g.variant=b,g.open=!0),i){if(!d.f.IS_DEVELOPMENT)return;let a="function"==typeof i?i():i,c=e?{code:e}:void 0;"error"===b?console.error(a,c):"warning"===b?console.warn(a,c):console.info(a,c)}},warn(a,b,c){g.open=!0,g.message=a,g.variant="warning",b&&console.warn(b,c)},close(){g.open=!1,g.message="",g.variant="info"}});a.s(["f",0,h])},465487,590404,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(56350),e=a.i(221728);a.i(404041);var f=a.i(645975),g=b,h=a.i(653157);a.i(225416),a.i(550230);var i=a.i(305840),j=a.i(162611);let k=j.m`
  :host {
    display: block;
  }

  div.container {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    overflow: hidden;
    height: auto;
    display: block;
  }

  div.container[status='hide'] {
    animation: fade-out;
    animation-duration: var(--apkt-duration-dynamic);
    animation-timing-function: ${({easings:a})=>a["ease-out-power-2"]};
    animation-fill-mode: both;
    animation-delay: 0s;
  }

  div.container[status='show'] {
    animation: fade-in;
    animation-duration: var(--apkt-duration-dynamic);
    animation-timing-function: ${({easings:a})=>a["ease-out-power-2"]};
    animation-fill-mode: both;
    animation-delay: var(--apkt-duration-dynamic);
  }

  @keyframes fade-in {
    from {
      opacity: 0;
      filter: blur(6px);
    }
    to {
      opacity: 1;
      filter: blur(0px);
    }
  }

  @keyframes fade-out {
    from {
      opacity: 1;
      filter: blur(0px);
    }
    to {
      opacity: 0;
      filter: blur(6px);
    }
  }
`;var l=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let m=class extends g.f{constructor(){super(...arguments),this.resizeObserver=void 0,this.unsubscribe=[],this.status="hide",this.view=e.f.state.view}firstUpdated(){this.status=i.f.hasFooter()?"show":"hide",this.unsubscribe.push(e.f.subscribeKey("view",a=>{this.view=a,this.status=i.f.hasFooter()?"show":"hide","hide"===this.status&&document.documentElement.style.setProperty("--apkt-footer-height","0px")})),this.resizeObserver=new ResizeObserver(a=>{for(let b of a)if(b.target===this.getWrapper()){let a=`${b.contentRect.height}px`;document.documentElement.style.setProperty("--apkt-footer-height",a)}}),this.resizeObserver.observe(this.getWrapper())}render(){return c.c`
      <div class="container" status=${this.status}>${this.templatePageContainer()}</div>
    `}templatePageContainer(){return i.f.hasFooter()?c.c` ${this.templateFooter()}`:null}templateFooter(){switch(this.view){case"Networks":return this.templateNetworksFooter();case"Connect":case"ConnectWallets":case"OnRampFiatSelect":case"OnRampTokenSelect":return c.c`<w3m-legal-footer></w3m-legal-footer>`;case"OnRampProviders":return c.c`<w3m-onramp-providers-footer></w3m-onramp-providers-footer>`;default:return null}}templateNetworksFooter(){return c.c` <wui-flex
      class="footer-in"
      padding="3"
      flexDirection="column"
      gap="3"
      alignItems="center"
    >
      <wui-text variant="md-regular" color="secondary" align="center">
        Your connected wallet may not support some of the networks available for this dApp
      </wui-text>
      <wui-link @click=${this.onNetworkHelp.bind(this)}>
        <wui-icon size="sm" color="accent-primary" slot="iconLeft" name="helpCircle"></wui-icon>
        What is a network
      </wui-link>
    </wui-flex>`}onNetworkHelp(){h.f.sendEvent({type:"track",event:"CLICK_NETWORK_HELP"}),e.f.push("WhatIsANetwork")}getWrapper(){return this.shadowRoot?.querySelector("div.container")}};m.styles=[k],l([(0,d.f)()],m.prototype,"status",void 0),l([(0,d.f)()],m.prototype,"view",void 0),m=l([(0,f.f)("w3m-footer")],m),a.s(["W3mFooter",0,m],590404);let n=j.m`
  :host {
    display: block;
    width: inherit;
  }
`;var o=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let p=class extends b.f{constructor(){super(),this.unsubscribe=[],this.viewState=e.f.state.view,this.history=e.f.state.history.join(","),this.unsubscribe.push(e.f.subscribeKey("view",()=>{this.history=e.f.state.history.join(","),document.documentElement.style.setProperty("--apkt-duration-dynamic","var(--apkt-durations-lg)")}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a()),document.documentElement.style.setProperty("--apkt-duration-dynamic","0s")}render(){return c.c`${this.templatePageContainer()}`}templatePageContainer(){return c.c`<w3m-router-container
      history=${this.history}
      .setView=${()=>{this.viewState=e.f.state.view}}
    >
      ${this.viewTemplate(this.viewState)}
    </w3m-router-container>`}viewTemplate(a){switch(a){case"AccountSettings":return c.c`<w3m-account-settings-view></w3m-account-settings-view>`;case"Account":return c.c`<w3m-account-view></w3m-account-view>`;case"AllWallets":return c.c`<w3m-all-wallets-view></w3m-all-wallets-view>`;case"ApproveTransaction":return c.c`<w3m-approve-transaction-view></w3m-approve-transaction-view>`;case"BuyInProgress":return c.c`<w3m-buy-in-progress-view></w3m-buy-in-progress-view>`;case"ChooseAccountName":return c.c`<w3m-choose-account-name-view></w3m-choose-account-name-view>`;case"Connect":default:return c.c`<w3m-connect-view></w3m-connect-view>`;case"Create":return c.c`<w3m-connect-view walletGuide="explore"></w3m-connect-view>`;case"ConnectingWalletConnect":return c.c`<w3m-connecting-wc-view></w3m-connecting-wc-view>`;case"ConnectingWalletConnectBasic":return c.c`<w3m-connecting-wc-basic-view></w3m-connecting-wc-basic-view>`;case"ConnectingExternal":return c.c`<w3m-connecting-external-view></w3m-connecting-external-view>`;case"ConnectingSiwe":return c.c`<w3m-connecting-siwe-view></w3m-connecting-siwe-view>`;case"ConnectWallets":return c.c`<w3m-connect-wallets-view></w3m-connect-wallets-view>`;case"ConnectSocials":return c.c`<w3m-connect-socials-view></w3m-connect-socials-view>`;case"ConnectingSocial":return c.c`<w3m-connecting-social-view></w3m-connecting-social-view>`;case"DataCapture":return c.c`<w3m-data-capture-view></w3m-data-capture-view>`;case"DataCaptureOtpConfirm":return c.c`<w3m-data-capture-otp-confirm-view></w3m-data-capture-otp-confirm-view>`;case"Downloads":return c.c`<w3m-downloads-view></w3m-downloads-view>`;case"EmailLogin":return c.c`<w3m-email-login-view></w3m-email-login-view>`;case"EmailVerifyOtp":return c.c`<w3m-email-verify-otp-view></w3m-email-verify-otp-view>`;case"EmailVerifyDevice":return c.c`<w3m-email-verify-device-view></w3m-email-verify-device-view>`;case"GetWallet":return c.c`<w3m-get-wallet-view></w3m-get-wallet-view>`;case"Networks":return c.c`<w3m-networks-view></w3m-networks-view>`;case"SwitchNetwork":return c.c`<w3m-network-switch-view></w3m-network-switch-view>`;case"ProfileWallets":return c.c`<w3m-profile-wallets-view></w3m-profile-wallets-view>`;case"Transactions":return c.c`<w3m-transactions-view></w3m-transactions-view>`;case"OnRampProviders":return c.c`<w3m-onramp-providers-view></w3m-onramp-providers-view>`;case"OnRampTokenSelect":return c.c`<w3m-onramp-token-select-view></w3m-onramp-token-select-view>`;case"OnRampFiatSelect":return c.c`<w3m-onramp-fiat-select-view></w3m-onramp-fiat-select-view>`;case"UpgradeEmailWallet":return c.c`<w3m-upgrade-wallet-view></w3m-upgrade-wallet-view>`;case"UpdateEmailWallet":return c.c`<w3m-update-email-wallet-view></w3m-update-email-wallet-view>`;case"UpdateEmailPrimaryOtp":return c.c`<w3m-update-email-primary-otp-view></w3m-update-email-primary-otp-view>`;case"UpdateEmailSecondaryOtp":return c.c`<w3m-update-email-secondary-otp-view></w3m-update-email-secondary-otp-view>`;case"UnsupportedChain":return c.c`<w3m-unsupported-chain-view></w3m-unsupported-chain-view>`;case"Swap":return c.c`<w3m-swap-view></w3m-swap-view>`;case"SwapSelectToken":return c.c`<w3m-swap-select-token-view></w3m-swap-select-token-view>`;case"SwapPreview":return c.c`<w3m-swap-preview-view></w3m-swap-preview-view>`;case"WalletSend":return c.c`<w3m-wallet-send-view></w3m-wallet-send-view>`;case"WalletSendSelectToken":return c.c`<w3m-wallet-send-select-token-view></w3m-wallet-send-select-token-view>`;case"WalletSendPreview":return c.c`<w3m-wallet-send-preview-view></w3m-wallet-send-preview-view>`;case"WalletSendConfirmed":return c.c`<w3m-send-confirmed-view></w3m-send-confirmed-view>`;case"WhatIsABuy":return c.c`<w3m-what-is-a-buy-view></w3m-what-is-a-buy-view>`;case"WalletReceive":return c.c`<w3m-wallet-receive-view></w3m-wallet-receive-view>`;case"WalletCompatibleNetworks":return c.c`<w3m-wallet-compatible-networks-view></w3m-wallet-compatible-networks-view>`;case"WhatIsAWallet":return c.c`<w3m-what-is-a-wallet-view></w3m-what-is-a-wallet-view>`;case"ConnectingMultiChain":return c.c`<w3m-connecting-multi-chain-view></w3m-connecting-multi-chain-view>`;case"WhatIsANetwork":return c.c`<w3m-what-is-a-network-view></w3m-what-is-a-network-view>`;case"ConnectingFarcaster":return c.c`<w3m-connecting-farcaster-view></w3m-connecting-farcaster-view>`;case"SwitchActiveChain":return c.c`<w3m-switch-active-chain-view></w3m-switch-active-chain-view>`;case"RegisterAccountName":return c.c`<w3m-register-account-name-view></w3m-register-account-name-view>`;case"RegisterAccountNameSuccess":return c.c`<w3m-register-account-name-success-view></w3m-register-account-name-success-view>`;case"SmartSessionCreated":return c.c`<w3m-smart-session-created-view></w3m-smart-session-created-view>`;case"SmartSessionList":return c.c`<w3m-smart-session-list-view></w3m-smart-session-list-view>`;case"SIWXSignMessage":return c.c`<w3m-siwx-sign-message-view></w3m-siwx-sign-message-view>`;case"Pay":return c.c`<w3m-pay-view></w3m-pay-view>`;case"PayLoading":return c.c`<w3m-pay-loading-view></w3m-pay-loading-view>`;case"PayQuote":return c.c`<w3m-pay-quote-view></w3m-pay-quote-view>`;case"FundWallet":return c.c`<w3m-fund-wallet-view></w3m-fund-wallet-view>`;case"PayWithExchange":return c.c`<w3m-deposit-from-exchange-view></w3m-deposit-from-exchange-view>`;case"PayWithExchangeSelectAsset":return c.c`<w3m-deposit-from-exchange-select-asset-view></w3m-deposit-from-exchange-select-asset-view>`;case"UsageExceeded":return c.c`<w3m-usage-exceeded-view></w3m-usage-exceeded-view>`;case"SmartAccountSettings":return c.c`<w3m-smart-account-settings-view></w3m-smart-account-settings-view>`}}};p.styles=[n],o([(0,d.f)()],p.prototype,"viewState",void 0),o([(0,d.f)()],p.prototype,"history",void 0),p=o([(0,f.f)("w3m-router")],p),a.s(["W3mRouter",0,p],465487)},225416,803596,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(56350),e=a.i(82283);a.i(404041);var f=a.i(645975);a.i(62238),a.i(249536);var g=b;a.i(852634),a.i(839009),a.i(73944);var h=a.i(459088),i=a.i(162611);let j=i.m`
  .reown-logo {
    height: 24px;
  }

  a {
    text-decoration: none;
    cursor: pointer;
    color: ${({tokens:a})=>a.theme.textSecondary};
  }

  a:hover {
    opacity: 0.9;
  }
`,k=class extends g.f{render(){return c.c`
      <a
        data-testid="ux-branding-reown"
        href=${"https://reown.com"}
        rel="noreferrer"
        target="_blank"
        style="text-decoration: none;"
      >
        <wui-flex
          justifyContent="center"
          alignItems="center"
          gap="1"
          .padding=${["01","0","3","0"]}
        >
          <wui-text variant="sm-regular" color="inherit"> UX by </wui-text>
          <wui-icon name="reown" size="inherit" class="reown-logo"></wui-icon>
        </wui-flex>
      </a>
    `}};k.styles=[h.e,h.j,j],k=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,f.f)("wui-ux-by-reown")],k),a.s([],803596);let l=i.m`
  :host wui-ux-by-reown {
    padding-top: 0;
  }

  :host wui-ux-by-reown.branding-only {
    padding-top: ${({spacing:a})=>a["3"]};
  }

  a {
    text-decoration: none;
    color: ${({tokens:a})=>a.core.textAccentPrimary};
    font-weight: 500;
  }
`;var m=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let n=class extends b.f{constructor(){super(),this.unsubscribe=[],this.remoteFeatures=e.f.state.remoteFeatures,this.unsubscribe.push(e.f.subscribeKey("remoteFeatures",a=>this.remoteFeatures=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let{termsConditionsUrl:a,privacyPolicyUrl:b}=e.f.state,d=e.f.state.features?.legalCheckbox;return(a||b)&&!d?c.c`
      <wui-flex flexDirection="column">
        <wui-flex .padding=${["4","3","3","3"]} justifyContent="center">
          <wui-text color="secondary" variant="md-regular" align="center">
            By connecting your wallet, you agree to our <br />
            ${this.termsTemplate()} ${this.andTemplate()} ${this.privacyTemplate()}
          </wui-text>
        </wui-flex>
        ${this.reownBrandingTemplate()}
      </wui-flex>
    `:c.c`
        <wui-flex flexDirection="column"> ${this.reownBrandingTemplate(!0)} </wui-flex>
      `}andTemplate(){let{termsConditionsUrl:a,privacyPolicyUrl:b}=e.f.state;return a&&b?"and":""}termsTemplate(){let{termsConditionsUrl:a}=e.f.state;return a?c.c`<a href=${a} target="_blank" rel="noopener noreferrer"
      >Terms of Service</a
    >`:null}privacyTemplate(){let{privacyPolicyUrl:a}=e.f.state;return a?c.c`<a href=${a} target="_blank" rel="noopener noreferrer"
      >Privacy Policy</a
    >`:null}reownBrandingTemplate(a=!1){return this.remoteFeatures?.reownBranding?a?c.c`<wui-ux-by-reown class="branding-only"></wui-ux-by-reown>`:c.c`<wui-ux-by-reown></wui-ux-by-reown>`:null}};n.styles=[l],m([(0,d.f)()],n.prototype,"remoteFeatures",void 0),n=m([(0,f.f)("w3m-legal-footer")],n),a.s([],225416)},550230,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479),d=a.i(960398),e=a.i(653157),f=a.i(82283),g=a.i(221728),h=a.i(564126);a.i(404041);var i=a.i(645975);a.i(62238),a.i(443452),a.i(210380),a.i(249536);var j=a.i(979484),k=a.i(315193);let l=k.m``,m=class extends b.f{render(){let{termsConditionsUrl:a,privacyPolicyUrl:b}=f.f.state;return a||b?c.c`
      <wui-flex
        .padding=${["4","3","3","3"]}
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        gap="3"
      >
        <wui-text color="secondary" variant="md-regular" align="center">
          We work with the best providers to give you the lowest fees and best support. More options
          coming soon!
        </wui-text>

        ${this.howDoesItWorkTemplate()}
      </wui-flex>
    `:null}howDoesItWorkTemplate(){return c.c` <wui-link @click=${this.onWhatIsBuy.bind(this)}>
      <wui-icon size="xs" color="accent-primary" slot="iconLeft" name="helpCircle"></wui-icon>
      How does it work?
    </wui-link>`}onWhatIsBuy(){e.f.sendEvent({type:"track",event:"SELECT_WHAT_IS_A_BUY",properties:{isSmartAccount:(0,h.P)(d.f.state.activeChain)===j.P.ACCOUNT_TYPES.SMART_ACCOUNT}}),g.f.push("WhatIsABuy")}};m.styles=[l],m=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,i.f)("w3m-onramp-providers-footer")],m),a.s([],550230)},741611,748449,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119),e=a.i(56350),f=a.i(803468),g=a.i(221728),h=a.i(365801),i=a.i(742710),j=a.i(592279);let k=(0,h.s)({message:"",open:!1,triggerRect:{width:0,height:0,top:0,left:0},variant:"shade"}),l=(0,j.O)({state:k,subscribe:a=>(0,h.i)(k,()=>a(k)),subscribeKey:(a,b)=>(0,i.T)(k,a,b),showTooltip({message:a,triggerRect:b,variant:c}){k.open=!0,k.message=a,k.triggerRect=b,k.variant=c},hide(){k.open=!1,k.message="",k.triggerRect={width:0,height:0,top:0,left:0}}});a.i(404041);var m=a.i(645975),n=a.i(315193);let o=n.m`
  :host {
    width: 100%;
    display: block;
  }
`;var p=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let q=class extends b.f{constructor(){super(),this.unsubscribe=[],this.text="",this.open=l.state.open,this.unsubscribe.push(g.f.subscribeKey("view",()=>{l.hide()}),f.f.subscribeKey("open",a=>{a||l.hide()}),l.subscribeKey("open",a=>{this.open=a}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a()),l.hide()}render(){return c.c`
      <div
        @pointermove=${this.onMouseEnter.bind(this)}
        @pointerleave=${this.onMouseLeave.bind(this)}
      >
        ${this.renderChildren()}
      </div>
    `}renderChildren(){return c.c`<slot></slot> `}onMouseEnter(){let a=this.getBoundingClientRect();if(!this.open){let b=document.querySelector("w3m-modal"),c={width:a.width,height:a.height,left:a.left,top:a.top};if(b){let d=b.getBoundingClientRect();c.left=a.left-(window.innerWidth-d.width)/2,c.top=a.top-(window.innerHeight-d.height)/2}l.showTooltip({message:this.text,triggerRect:c,variant:"shade"})}}onMouseLeave(a){this.contains(a.relatedTarget)||l.hide()}};q.styles=[o],p([(0,d.f)()],q.prototype,"text",void 0),p([(0,e.f)()],q.prototype,"open",void 0),q=p([(0,m.f)("w3m-tooltip-trigger")],q),a.s([],741611);var r=b;a.i(62238),a.i(443452),a.i(249536);var s=a.i(162611);let t=s.m`
  :host {
    pointer-events: none;
  }

  :host > wui-flex {
    display: var(--w3m-tooltip-display);
    opacity: var(--w3m-tooltip-opacity);
    padding: 9px ${({spacing:a})=>a["3"]} 10px ${({spacing:a})=>a["3"]};
    border-radius: ${({borderRadius:a})=>a["3"]};
    color: ${({tokens:a})=>a.theme.backgroundPrimary};
    position: absolute;
    top: var(--w3m-tooltip-top);
    left: var(--w3m-tooltip-left);
    transform: translate(calc(-50% + var(--w3m-tooltip-parent-width)), calc(-100% - 8px));
    max-width: calc(var(--apkt-modal-width) - ${({spacing:a})=>a["5"]});
    transition: opacity ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: opacity;
    opacity: 0;
    animation-duration: ${({durations:a})=>a.xl};
    animation-timing-function: ${({easings:a})=>a["ease-out-power-2"]};
    animation-name: fade-in;
    animation-fill-mode: forwards;
  }

  :host([data-variant='shade']) > wui-flex {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  :host([data-variant='shade']) > wui-flex > wui-text {
    color: ${({tokens:a})=>a.theme.textSecondary};
  }

  :host([data-variant='fill']) > wui-flex {
    background-color: ${({tokens:a})=>a.theme.backgroundPrimary};
    border: 1px solid ${({tokens:a})=>a.theme.borderPrimary};
  }

  wui-icon {
    position: absolute;
    width: 12px !important;
    height: 4px !important;
    color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  wui-icon[data-placement='top'] {
    bottom: 0px;
    left: 50%;
    transform: translate(-50%, 95%);
  }

  wui-icon[data-placement='bottom'] {
    top: 0;
    left: 50%;
    transform: translate(-50%, -95%) rotate(180deg);
  }

  wui-icon[data-placement='right'] {
    top: 50%;
    left: 0;
    transform: translate(-65%, -50%) rotate(90deg);
  }

  wui-icon[data-placement='left'] {
    top: 50%;
    right: 0%;
    transform: translate(65%, -50%) rotate(270deg);
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;var u=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let v=class extends r.f{constructor(){super(),this.unsubscribe=[],this.open=l.state.open,this.message=l.state.message,this.triggerRect=l.state.triggerRect,this.variant=l.state.variant,this.unsubscribe.push(l.subscribe(a=>{this.open=a.open,this.message=a.message,this.triggerRect=a.triggerRect,this.variant=a.variant}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){this.dataset.variant=this.variant;let a=this.triggerRect.top,b=this.triggerRect.left;return this.style.cssText=`
    --w3m-tooltip-top: ${a}px;
    --w3m-tooltip-left: ${b}px;
    --w3m-tooltip-parent-width: ${this.triggerRect.width/2}px;
    --w3m-tooltip-display: ${this.open?"flex":"none"};
    --w3m-tooltip-opacity: ${+!!this.open};
    `,c.c`<wui-flex>
      <wui-icon data-placement="top" size="inherit" name="cursor"></wui-icon>
      <wui-text color="primary" variant="sm-regular">${this.message}</wui-text>
    </wui-flex>`}};v.styles=[t],u([(0,e.f)()],v.prototype,"open",void 0),u([(0,e.f)()],v.prototype,"message",void 0),u([(0,e.f)()],v.prototype,"triggerRect",void 0),u([(0,e.f)()],v.prototype,"variant",void 0),v=u([(0,m.f)("w3m-tooltip")],v),a.s([],748449)},907170,695553,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(852634);var e=a.i(459088),f=a.i(645975),g=a.i(162611);let h=g.m`
  button {
    background-color: transparent;
    padding: ${({spacing:a})=>a[1]};
  }

  button:focus-visible {
    box-shadow: 0 0 0 4px ${({tokens:a})=>a.core.foregroundAccent020};
  }

  button[data-variant='accent']:hover:enabled,
  button[data-variant='accent']:focus-visible {
    background-color: ${({tokens:a})=>a.core.foregroundAccent010};
  }

  button[data-variant='primary']:hover:enabled,
  button[data-variant='primary']:focus-visible,
  button[data-variant='secondary']:hover:enabled,
  button[data-variant='secondary']:focus-visible {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  button[data-size='xs'] > wui-icon {
    width: 8px;
    height: 8px;
  }

  button[data-size='sm'] > wui-icon {
    width: 12px;
    height: 12px;
  }

  button[data-size='xs'],
  button[data-size='sm'] {
    border-radius: ${({borderRadius:a})=>a[1]};
  }

  button[data-size='md'],
  button[data-size='lg'] {
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  button[data-size='md'] > wui-icon {
    width: 16px;
    height: 16px;
  }

  button[data-size='lg'] > wui-icon {
    width: 20px;
    height: 20px;
  }

  button:disabled {
    background-color: transparent;
    cursor: not-allowed;
    opacity: 0.5;
  }

  button:hover:not(:disabled) {
    background-color: var(--wui-color-accent-glass-015);
  }

  button:focus-visible:not(:disabled) {
    background-color: var(--wui-color-accent-glass-015);
    box-shadow:
      inset 0 0 0 1px var(--wui-color-accent-100),
      0 0 0 4px var(--wui-color-accent-glass-020);
  }
`;var i=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let j=class extends b.f{constructor(){super(...arguments),this.size="md",this.disabled=!1,this.icon="copy",this.iconColor="default",this.variant="accent"}render(){return c.c`
      <button data-variant=${this.variant} ?disabled=${this.disabled} data-size=${this.size}>
        <wui-icon
          color=${({accent:"accent-primary",primary:"inverse",secondary:"default"})[this.variant]||this.iconColor}
          size=${this.size}
          name=${this.icon}
        ></wui-icon>
      </button>
    `}};j.styles=[e.e,e.j,h],i([(0,d.f)()],j.prototype,"size",void 0),i([(0,d.f)({type:Boolean})],j.prototype,"disabled",void 0),i([(0,d.f)()],j.prototype,"icon",void 0),i([(0,d.f)()],j.prototype,"iconColor",void 0),i([(0,d.f)()],j.prototype,"variant",void 0),j=i([(0,f.f)("wui-icon-link")],j),a.s([],695553),a.s([],907170)},143053,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(234051);var e=a.i(829389);a.i(383227),a.i(839009);var f=a.i(459088),g=a.i(645975),h=a.i(162611);let i=h.m`
  :host {
    width: 100%;
  }

  :host([data-type='primary']) > button {
    background-color: ${({tokens:a})=>a.theme.backgroundPrimary};
  }

  :host([data-type='secondary']) > button {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: ${({spacing:a})=>a[3]};
    width: 100%;
    border-radius: ${({borderRadius:a})=>a[4]};
    transition:
      background-color ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      scale ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color, scale;
  }

  wui-text {
    text-transform: capitalize;
  }

  wui-image {
    color: ${({tokens:a})=>a.theme.textPrimary};
  }

  @media (hover: hover) {
    :host([data-type='primary']) > button:hover:enabled {
      background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    }

    :host([data-type='secondary']) > button:hover:enabled {
      background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    }
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;var j=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let k=class extends b.f{constructor(){super(...arguments),this.type="primary",this.imageSrc="google",this.imageSize=void 0,this.loading=!1,this.boxColor="foregroundPrimary",this.disabled=!1,this.rightIcon=!0,this.boxed=!0,this.rounded=!1,this.fullSize=!1}render(){return this.dataset.rounded=this.rounded?"true":"false",this.dataset.type=this.type,c.c`
      <button
        ?disabled=${!!this.loading||!!this.disabled}
        data-loading=${this.loading}
        tabindex=${(0,e.f)(this.tabIdx)}
      >
        <wui-flex gap="2" alignItems="center">
          ${this.templateLeftIcon()}
          <wui-flex gap="1">
            <slot></slot>
          </wui-flex>
        </wui-flex>
        ${this.templateRightIcon()}
      </button>
    `}templateLeftIcon(){return this.icon?c.c`<wui-image
        icon=${this.icon}
        iconColor=${(0,e.f)(this.iconColor)}
        ?boxed=${this.boxed}
        ?rounded=${this.rounded}
        boxColor=${this.boxColor}
      ></wui-image>`:c.c`<wui-image
      ?boxed=${this.boxed}
      ?rounded=${this.rounded}
      ?fullSize=${this.fullSize}
      size=${(0,e.f)(this.imageSize)}
      src=${this.imageSrc}
      boxColor=${this.boxColor}
    ></wui-image>`}templateRightIcon(){return this.rightIcon?this.loading?c.c`<wui-loading-spinner size="md" color="accent-primary"></wui-loading-spinner>`:c.c`<wui-icon name="chevronRight" size="lg" color="default"></wui-icon>`:null}};k.styles=[f.e,f.j,i],j([(0,d.f)()],k.prototype,"type",void 0),j([(0,d.f)()],k.prototype,"imageSrc",void 0),j([(0,d.f)()],k.prototype,"imageSize",void 0),j([(0,d.f)()],k.prototype,"icon",void 0),j([(0,d.f)()],k.prototype,"iconColor",void 0),j([(0,d.f)({type:Boolean})],k.prototype,"loading",void 0),j([(0,d.f)()],k.prototype,"tabIdx",void 0),j([(0,d.f)()],k.prototype,"boxColor",void 0),j([(0,d.f)({type:Boolean})],k.prototype,"disabled",void 0),j([(0,d.f)({type:Boolean})],k.prototype,"rightIcon",void 0),j([(0,d.f)({type:Boolean})],k.prototype,"boxed",void 0),j([(0,d.f)({type:Boolean})],k.prototype,"rounded",void 0),j([(0,d.f)({type:Boolean})],k.prototype,"fullSize",void 0),k=j([(0,g.f)("wui-list-item")],k),a.s([],143053)},987789,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(234051);var e=a.i(829389);a.i(852634),a.i(839009),a.i(912190);var f=a.i(459088),g=a.i(645975),h=b;a.i(720226);var i=a.i(162611);let j=i.m`
  :host {
    position: relative;
    border-radius: ${({borderRadius:a})=>a[2]};
    width: 40px;
    height: 40px;
    overflow: hidden;
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    display: flex;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    column-gap: ${({spacing:a})=>a[1]};
    padding: ${({spacing:a})=>a[1]};
  }

  :host > wui-wallet-image {
    width: 14px;
    height: 14px;
    border-radius: 2px;
  }
`;var k=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let l=class extends h.f{constructor(){super(...arguments),this.walletImages=[]}render(){let a=this.walletImages.length<4;return c.c`${this.walletImages.slice(0,4).map(({src:a,walletName:b})=>c.c`
          <wui-wallet-image
            size="sm"
            imageSrc=${a}
            name=${(0,e.f)(b)}
          ></wui-wallet-image>
        `)}
    ${a?[...Array(4-this.walletImages.length)].map(()=>c.c` <wui-wallet-image size="sm" name=""></wui-wallet-image>`):null} `}};l.styles=[f.e,j],k([(0,d.f)({type:Array})],l.prototype,"walletImages",void 0),l=k([(0,g.f)("wui-all-wallets-image")],l),a.i(630352);let m=i.m`
  :host {
    width: 100%;
  }

  button {
    column-gap: ${({spacing:a})=>a[2]};
    padding: ${({spacing:a})=>a[3]};
    width: 100%;
    background-color: transparent;
    border-radius: ${({borderRadius:a})=>a[4]};
    color: ${({tokens:a})=>a.theme.textPrimary};
  }

  button > wui-wallet-image {
    background: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  button > wui-text:nth-child(2) {
    display: flex;
    flex: 1;
  }

  button:hover:enabled {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  button[data-all-wallets='true'] {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  button[data-all-wallets='true']:hover:enabled {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  button:focus-visible:enabled {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    box-shadow: 0 0 0 4px ${({tokens:a})=>a.core.foregroundAccent020};
  }

  button:disabled {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    opacity: 0.5;
    cursor: not-allowed;
  }

  button:disabled > wui-tag {
    background-color: ${({tokens:a})=>a.core.glass010};
    color: ${({tokens:a})=>a.theme.foregroundTertiary};
  }

  wui-flex.namespace-icon {
    width: 16px;
    height: 16px;
    border-radius: ${({borderRadius:a})=>a.round};
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    box-shadow: 0 0 0 2px ${({tokens:a})=>a.theme.backgroundPrimary};
    transition: box-shadow var(--apkt-durations-lg) var(--apkt-easings-ease-out-power-2);
  }

  button:hover:enabled wui-flex.namespace-icon {
    box-shadow: 0 0 0 2px ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  wui-flex.namespace-icon > wui-icon {
    width: 10px;
    height: 10px;
  }

  wui-flex.namespace-icon:not(:first-child) {
    margin-left: -4px;
  }
`;var n=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let o={eip155:"ethereum",solana:"solana",bip122:"bitcoin",polkadot:void 0,cosmos:void 0,sui:void 0,stacks:void 0,ton:"ton",tron:"tron",stellar:void 0},p=class extends b.f{constructor(){super(...arguments),this.walletImages=[],this.imageSrc="",this.name="",this.size="md",this.tabIdx=void 0,this.namespaces=[],this.disabled=!1,this.showAllWallets=!1,this.loading=!1,this.loadingSpinnerColor="accent-100"}render(){return this.dataset.size=this.size,c.c`
      <button
        ?disabled=${this.disabled}
        data-all-wallets=${this.showAllWallets}
        tabindex=${(0,e.f)(this.tabIdx)}
      >
        ${this.templateAllWallets()} ${this.templateWalletImage()}
        <wui-flex flexDirection="column" justifyContent="center" alignItems="flex-start" gap="1">
          <wui-text variant="lg-regular" color="inherit">${this.name}</wui-text>
          ${this.templateNamespaces()}
        </wui-flex>
        ${this.templateStatus()}
        <wui-icon name="chevronRight" size="lg" color="default"></wui-icon>
      </button>
    `}templateNamespaces(){return this.namespaces?.length?c.c`<wui-flex alignItems="center" gap="0">
        ${this.namespaces.map((a,b)=>c.c`<wui-flex
              alignItems="center"
              justifyContent="center"
              zIndex=${(this.namespaces?.length??0)*2-b}
              class="namespace-icon"
            >
              <wui-icon
                name=${(0,e.f)(o[a])}
                size="sm"
                color="default"
              ></wui-icon>
            </wui-flex>`)}
      </wui-flex>`:null}templateAllWallets(){return this.showAllWallets&&this.imageSrc?c.c` <wui-all-wallets-image .imageeSrc=${this.imageSrc}> </wui-all-wallets-image> `:this.showAllWallets&&this.walletIcon?c.c` <wui-wallet-image .walletIcon=${this.walletIcon} size="sm"> </wui-wallet-image> `:null}templateWalletImage(){return!this.showAllWallets&&this.imageSrc?c.c`<wui-wallet-image
        size=${(0,e.f)("sm"===this.size?"sm":"md")}
        imageSrc=${this.imageSrc}
        name=${this.name}
      ></wui-wallet-image>`:this.showAllWallets||this.imageSrc?null:c.c`<wui-wallet-image size="sm" name=${this.name}></wui-wallet-image>`}templateStatus(){return this.loading?c.c`<wui-loading-spinner size="lg" color="accent-primary"></wui-loading-spinner>`:this.tagLabel&&this.tagVariant?c.c`<wui-tag size="sm" variant=${this.tagVariant}>${this.tagLabel}</wui-tag>`:null}};p.styles=[f.e,f.j,m],n([(0,d.f)({type:Array})],p.prototype,"walletImages",void 0),n([(0,d.f)()],p.prototype,"imageSrc",void 0),n([(0,d.f)()],p.prototype,"name",void 0),n([(0,d.f)()],p.prototype,"size",void 0),n([(0,d.f)()],p.prototype,"tagLabel",void 0),n([(0,d.f)()],p.prototype,"tagVariant",void 0),n([(0,d.f)()],p.prototype,"walletIcon",void 0),n([(0,d.f)()],p.prototype,"tabIdx",void 0),n([(0,d.f)({type:Array})],p.prototype,"namespaces",void 0),n([(0,d.f)({type:Boolean})],p.prototype,"disabled",void 0),n([(0,d.f)({type:Boolean})],p.prototype,"showAllWallets",void 0),n([(0,d.f)({type:Boolean})],p.prototype,"loading",void 0),n([(0,d.f)({type:String})],p.prototype,"loadingSpinnerColor",void 0),p=n([(0,g.f)("wui-list-wallet")],p),a.s([],987789)},774339,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119),e=a.i(116275),f=a.i(252157);let g=c.V`
  <svg fill="none" viewBox="0 0 36 40">
    <path
      d="M15.4 2.1a5.21 5.21 0 0 1 5.2 0l11.61 6.7a5.21 5.21 0 0 1 2.61 4.52v13.4c0 1.87-1 3.59-2.6 4.52l-11.61 6.7c-1.62.93-3.6.93-5.22 0l-11.6-6.7a5.21 5.21 0 0 1-2.61-4.51v-13.4c0-1.87 1-3.6 2.6-4.52L15.4 2.1Z"
    />
  </svg>
`;a.i(852634),a.i(864380);var h=a.i(459088),i=a.i(645975),j=a.i(162611);let k=j.m`
  :host {
    position: relative;
    border-radius: inherit;
    display: flex;
    justify-content: center;
    align-items: center;
    width: var(--local-width);
    height: var(--local-height);
  }

  :host([data-round='true']) {
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: 100%;
    outline: 1px solid ${({tokens:a})=>a.core.glass010};
  }

  svg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
  }

  svg > path {
    stroke: var(--local-stroke);
  }

  wui-image {
    width: 100%;
    height: 100%;
    -webkit-clip-path: var(--local-path);
    clip-path: var(--local-path);
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  wui-icon {
    transform: translateY(-5%);
    width: var(--local-icon-size);
    height: var(--local-icon-size);
  }
`;var l=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let m=class extends b.f{constructor(){super(...arguments),this.size="md",this.name="uknown",this.networkImagesBySize={sm:g,md:f.f,lg:e.f},this.selected=!1,this.round=!1}render(){return this.round?(this.dataset.round="true",this.style.cssText=`
      --local-width: var(--apkt-spacing-10);
      --local-height: var(--apkt-spacing-10);
      --local-icon-size: var(--apkt-spacing-4);
    `):this.style.cssText=`

      --local-path: var(--apkt-path-network-${this.size});
      --local-width:  var(--apkt-width-network-${this.size});
      --local-height:  var(--apkt-height-network-${this.size});
      --local-icon-size:  var(--apkt-spacing-${({sm:"4",md:"6",lg:"10"})[this.size]});
    `,c.c`${this.templateVisual()} ${this.svgTemplate()} `}svgTemplate(){return this.round?null:this.networkImagesBySize[this.size]}templateVisual(){return this.imageSrc?c.c`<wui-image src=${this.imageSrc} alt=${this.name}></wui-image>`:c.c`<wui-icon size="inherit" color="default" name="networkPlaceholder"></wui-icon>`}};m.styles=[h.e,k],l([(0,d.f)()],m.prototype,"size",void 0),l([(0,d.f)()],m.prototype,"name",void 0),l([(0,d.f)({type:Object})],m.prototype,"networkImagesBySize",void 0),l([(0,d.f)()],m.prototype,"imageSrc",void 0),l([(0,d.f)({type:Boolean})],m.prototype,"selected",void 0),l([(0,d.f)({type:Boolean})],m.prototype,"round",void 0),m=l([(0,i.f)("wui-network-image")],m),a.s([],774339)},79929,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(839009);var e=a.i(459088),f=a.i(645975),g=a.i(162611);let h=g.m`
  :host {
    position: relative;
    display: flex;
    width: 100%;
    height: 1px;
    background-color: ${({tokens:a})=>a.theme.borderPrimary};
    justify-content: center;
    align-items: center;
  }

  :host > wui-text {
    position: absolute;
    padding: 0px 8px;
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color;
  }

  :host([data-bg-color='primary']) > wui-text {
    background-color: ${({tokens:a})=>a.theme.backgroundPrimary};
  }

  :host([data-bg-color='secondary']) > wui-text {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }
`;var i=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let j=class extends b.f{constructor(){super(...arguments),this.text="",this.bgColor="primary"}render(){return this.dataset.bgColor=this.bgColor,c.c`${this.template()}`}template(){return this.text?c.c`<wui-text variant="md-regular" color="secondary">${this.text}</wui-text>`:null}};j.styles=[e.e,h],i([(0,d.f)()],j.prototype,"text",void 0),i([(0,d.f)()],j.prototype,"bgColor",void 0),j=i([(0,f.f)("wui-separator")],j),a.s([],79929)},780313,a=>{a.i(864576),a.s([])},988016,a=>{a.i(630352),a.s([])},956303,a=>{a.i(720226),a.s([])},604415,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(234051);var e=a.i(829389);a.i(852634),a.i(864380),a.i(839009),a.i(73944);var f=a.i(459088),g=a.i(112699),h=a.i(645975),i=a.i(162611);let j=i.m`
  button {
    display: flex;
    align-items: center;
    height: 40px;
    padding: ${({spacing:a})=>a[2]};
    border-radius: ${({borderRadius:a})=>a[4]};
    column-gap: ${({spacing:a})=>a[1]};
    background-color: transparent;
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color;
  }

  wui-image,
  .icon-box {
    width: ${({spacing:a})=>a[6]};
    height: ${({spacing:a})=>a[6]};
    border-radius: ${({borderRadius:a})=>a[4]};
  }

  wui-text {
    flex: 1;
  }

  .icon-box {
    position: relative;
  }

  .icon-box[data-active='true'] {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  .circle {
    position: absolute;
    left: 16px;
    top: 15px;
    width: 8px;
    height: 8px;
    background-color: ${({tokens:a})=>a.core.textSuccess};
    box-shadow: 0 0 0 2px ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: 50%;
  }

  /* -- Hover & Active states ----------------------------------------------------------- */
  @media (hover: hover) {
    button:hover:enabled,
    button:active:enabled {
      background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    }
  }
`;var k=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let l=class extends b.f{constructor(){super(...arguments),this.address="",this.profileName="",this.alt="",this.imageSrc="",this.icon=void 0,this.iconSize="md",this.enableGreenCircle=!0,this.loading=!1,this.charsStart=4,this.charsEnd=6}render(){return c.c`
      <button>
        ${this.leftImageTemplate()} ${this.textTemplate()} ${this.rightImageTemplate()}
      </button>
    `}leftImageTemplate(){let a=this.icon?c.c`<wui-icon
          size=${(0,e.f)(this.iconSize)}
          color="default"
          name=${this.icon}
          class="icon"
        ></wui-icon>`:c.c`<wui-image src=${this.imageSrc} alt=${this.alt}></wui-image>`;return c.c`
      <wui-flex
        alignItems="center"
        justifyContent="center"
        class="icon-box"
        data-active=${!!this.icon}
      >
        ${a}
        ${this.enableGreenCircle?c.c`<wui-flex class="circle"></wui-flex>`:null}
      </wui-flex>
    `}textTemplate(){return c.c`
      <wui-text variant="lg-regular" color="primary">
        ${g.f.getTruncateString({string:this.profileName||this.address,charsStart:this.profileName?16:this.charsStart,charsEnd:this.profileName?0:this.charsEnd,truncate:this.profileName?"end":"middle"})}
      </wui-text>
    `}rightImageTemplate(){return c.c`<wui-icon name="chevronBottom" size="sm" color="default"></wui-icon>`}};l.styles=[f.e,f.j,j],k([(0,d.f)()],l.prototype,"address",void 0),k([(0,d.f)()],l.prototype,"profileName",void 0),k([(0,d.f)()],l.prototype,"alt",void 0),k([(0,d.f)()],l.prototype,"imageSrc",void 0),k([(0,d.f)()],l.prototype,"icon",void 0),k([(0,d.f)()],l.prototype,"iconSize",void 0),k([(0,d.f)({type:Boolean})],l.prototype,"enableGreenCircle",void 0),k([(0,d.f)({type:Boolean})],l.prototype,"loading",void 0),k([(0,d.f)({type:Number})],l.prototype,"charsStart",void 0),k([(0,d.f)({type:Number})],l.prototype,"charsEnd",void 0),l=k([(0,h.f)("wui-wallet-switch")],l),a.s([],604415)},116275,a=>{a.i(812207);var b=a.i(654479);let c=b.V`<svg width="86" height="96" fill="none">
  <path
    d="M78.3244 18.926L50.1808 2.45078C45.7376 -0.150261 40.2624 -0.150262 35.8192 2.45078L7.6756 18.926C3.23322 21.5266 0.5 26.3301 0.5 31.5248V64.4752C0.5 69.6699 3.23322 74.4734 7.6756 77.074L35.8192 93.5492C40.2624 96.1503 45.7376 96.1503 50.1808 93.5492L78.3244 77.074C82.7668 74.4734 85.5 69.6699 85.5 64.4752V31.5248C85.5 26.3301 82.7668 21.5266 78.3244 18.926Z"
  />
</svg>`;a.s(["f",0,c])},252157,a=>{a.i(812207);var b=a.i(654479);let c=b.V`<svg  viewBox="0 0 48 54" fill="none">
  <path
    d="M43.4605 10.7248L28.0485 1.61089C25.5438 0.129705 22.4562 0.129705 19.9515 1.61088L4.53951 10.7248C2.03626 12.2051 0.5 14.9365 0.5 17.886V36.1139C0.5 39.0635 2.03626 41.7949 4.53951 43.2752L19.9515 52.3891C22.4562 53.8703 25.5438 53.8703 28.0485 52.3891L43.4605 43.2752C45.9637 41.7949 47.5 39.0635 47.5 36.114V17.8861C47.5 14.9365 45.9637 12.2051 43.4605 10.7248Z"
  />
</svg>`;a.s(["f",0,c])},720226,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(852634),a.i(864380);var e=a.i(459088),f=a.i(645975);a.i(912190);var g=a.i(162611);let h=g.m`
  :host {
    position: relative;
    background-color: ${({tokens:a})=>a.theme.foregroundTertiary};
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: inherit;
    border-radius: var(--local-border-radius);
  }

  :host([data-image='true']) {
    background-color: transparent;
  }

  :host > wui-flex {
    overflow: hidden;
    border-radius: inherit;
    border-radius: var(--local-border-radius);
  }

  :host([data-size='sm']) {
    width: 32px;
    height: 32px;
  }

  :host([data-size='md']) {
    width: 40px;
    height: 40px;
  }

  :host([data-size='lg']) {
    width: 56px;
    height: 56px;
  }

  :host([name='Extension'])::after {
    border: 1px solid ${({colors:a})=>a.accent010};
  }

  :host([data-wallet-icon='allWallets'])::after {
    border: 1px solid ${({colors:a})=>a.accent010};
  }

  wui-icon[data-parent-size='inherit'] {
    width: 75%;
    height: 75%;
    align-items: center;
  }

  wui-icon {
    color: ${({tokens:a})=>a.theme.iconDefault};
  }

  wui-icon[data-parent-size='sm'] {
    width: 24px;
    height: 24px;
  }

  wui-icon[data-parent-size='md'] {
    width: 32px;
    height: 32px;
  }

  :host > wui-icon-box {
    position: absolute;
    overflow: hidden;
    right: -1px;
    bottom: -2px;
    z-index: 1;
    border: 2px solid ${({tokens:a})=>a.theme.backgroundPrimary};
    padding: 1px;
  }
`;var i=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let j=class extends b.f{constructor(){super(...arguments),this.size="md",this.name="",this.installed=!1,this.badgeSize="xs"}render(){let a="1";return"lg"===this.size?a="4":"md"===this.size?a="2":"sm"===this.size&&(a="1"),this.style.cssText=`
       --local-border-radius: var(--apkt-borderRadius-${a});
   `,this.dataset.size=this.size,this.imageSrc&&(this.dataset.image="true"),this.walletIcon&&(this.dataset.walletIcon=this.walletIcon),c.c`
      <wui-flex justifyContent="center" alignItems="center"> ${this.templateVisual()} </wui-flex>
    `}templateVisual(){return this.imageSrc?c.c`<wui-image src=${this.imageSrc} alt=${this.name}></wui-image>`:this.walletIcon?c.c`<wui-icon size="md" color="default" name=${this.walletIcon}></wui-icon>`:c.c`<wui-icon
      data-parent-size=${this.size}
      size="inherit"
      color="inherit"
      name="wallet"
    ></wui-icon>`}};j.styles=[e.e,h],i([(0,d.f)()],j.prototype,"size",void 0),i([(0,d.f)()],j.prototype,"name",void 0),i([(0,d.f)()],j.prototype,"imageSrc",void 0),i([(0,d.f)()],j.prototype,"walletIcon",void 0),i([(0,d.f)({type:Boolean})],j.prototype,"installed",void 0),i([(0,d.f)()],j.prototype,"badgeSize",void 0),j=i([(0,f.f)("wui-wallet-image")],j),a.s([],720226)},608601,a=>{a.s(["f",0,{interpolate(a,b,c){if(2!==a.length||2!==b.length)throw Error("inputRange and outputRange must be an array of length 2");let d=a[0]||0,e=a[1]||0,f=b[0]||0,g=b[1]||0;return c<d?f:c>e?g:(g-f)/(e-d)*(c-d)+f}}])},16555,a=>{let b={METMASK_CONNECTOR_NAME:"MetaMask",TRUST_CONNECTOR_NAME:"Trust Wallet",SOLFLARE_CONNECTOR_NAME:"Solflare",PHANTOM_CONNECTOR_NAME:"Phantom",COIN98_CONNECTOR_NAME:"Coin98",MAGIC_EDEN_CONNECTOR_NAME:"Magic Eden",BACKPACK_CONNECTOR_NAME:"Backpack",BITGET_CONNECTOR_NAME:"Bitget Wallet",FRONTIER_CONNECTOR_NAME:"Frontier",XVERSE_CONNECTOR_NAME:"Xverse Wallet",LEATHER_CONNECTOR_NAME:"Leather",OKX_CONNECTOR_NAME:"OKX Wallet",BINANCE_CONNECTOR_NAME:"Binance Wallet",EIP155:a.i(401564).f.CHAIN.EVM,ADD_CHAIN_METHOD:"wallet_addEthereumChain",EIP6963_ANNOUNCE_EVENT:"eip6963:announceProvider",EIP6963_REQUEST_EVENT:"eip6963:requestProvider",CONNECTOR_RDNS_MAP:{coinbaseWallet:"com.coinbase.wallet",coinbaseWalletSDK:"com.coinbase.wallet"},CONNECTOR_TYPE_EXTERNAL:"EXTERNAL",CONNECTOR_TYPE_WALLET_CONNECT:"WALLET_CONNECT",CONNECTOR_TYPE_INJECTED:"INJECTED",CONNECTOR_TYPE_ANNOUNCED:"ANNOUNCED",CONNECTOR_TYPE_AUTH:"AUTH",CONNECTOR_TYPE_MULTI_CHAIN:"MULTI_CHAIN",CONNECTOR_TYPE_W3M_AUTH:"AUTH",getSDKVersionWarningMessage:(a,b)=>`
     @@@@@@@           @@@@@@@@@@@@@@@@@@      
   @@@@@@@@@@@      @@@@@@@@@@@@@@@@@@@@@@@@   
  @@@@@@@@@@@@@    @@@@@@@@@@@@@@@@@@@@@@@@@@  
 @@@@@@@@@@@@@@@  @@@@@@@@@@@@@@@@@@@@@@@@@@@  
 @@@@@@@@@@@@@@@  @@@@@@@@@@@@@@   @@@@@@@@@@@ 
 @@@@@@@@@@@@@@@  @@@@@@@@@@@@@   @@@@@@@@@@@@ 
 @@@@@@@@@@@@@@@  @@@@@@@@@@@@@  @@@@@@@@@@@@@
 @@@@@@@@@@@@@@@  @@@@@@@@@@@@   @@@@@@@@@@@@@    
 @@@@@@   @@@@@@  @@@@@@@@@@@   @@@@@@@@@@@@@@    
 @@@@@@   @@@@@@  @@@@@@@@@@@  @@@@@@@@@@@@@@@ 
 @@@@@@@@@@@@@@@  @@@@@@@@@@   @@@@@@@@@@@@@@@ 
 @@@@@@@@@@@@@@@  @@@@@@@@@@@@@@@@@@@@@@@@@@@  
  @@@@@@@@@@@@@    @@@@@@@@@@@@@@@@@@@@@@@@@@  
   @@@@@@@@@@@      @@@@@@@@@@@@@@@@@@@@@@@@   
      @@@@@            @@@@@@@@@@@@@@@@@@  
      
AppKit SDK version ${a} is outdated. Latest version is ${b}. Please update to the latest version for bug fixes and new features.
            
Changelog: https://github.com/reown-com/appkit/releases
NPM Registry: https://www.npmjs.com/package/@reown/appkit`};a.s(["f",0,b])},769718,a=>{var b=a.i(401564),c=a.i(960398),d=a.i(149454),e=a.i(758331),f=a.i(16555);let g={getCaipTokens(a){if(!a)return;let b={};return Object.entries(a).forEach(([a,c])=>{b[`${f.f.EIP155}:${a}`]=c}),b},isLowerCaseMatch:(a,b)=>a?.toLowerCase()===b?.toLowerCase(),getActiveNamespaceConnectedToAuth(){let a=c.f.state.activeChain;return b.f.AUTH_CONNECTOR_SUPPORTED_CHAINS.find(c=>d.f.getConnectorId(c)===b.f.CONNECTOR_ID.AUTH&&c===a)},withRetry({conditionFn:a,intervalMs:b,maxRetries:c}){let d=0;return new Promise(e=>{!async function f(){return(d+=1,await a())?e(!0):d>=c?e(!1):(setTimeout(f,b),null)}()})},userChainIdToChainNamespace(a){if("number"==typeof a)return b.f.CHAIN.EVM;let[c]=a.split(":");return c},getOtherAuthNamespaces:a=>a?b.f.AUTH_CONNECTOR_SUPPORTED_CHAINS.filter(b=>b!==a):[],getConnectorStorageInfo(a,b){let c=e.f.getConnections()[b]??[];return{hasDisconnected:e.f.isConnectorDisconnected(a,b),hasConnected:c.some(b=>g.isLowerCaseMatch(b.connectorId,a))}}};a.s(["f",0,g])}]);})()