(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,863166,a=>{"use strict";a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(56350);a.i(234051);var e=a.i(829389),f=a.i(82283),g=a.i(455587);a.i(404041);var h=a.i(645975);a.i(62238),a.i(729084);var i=b,j=a.i(120119),k=a.i(851887),l=a.i(886259),m=a.i(149454),n=a.i(360334),o=a.i(221728),p=a.i(328182),q=a.i(227302);a.i(655934);var r=a.i(542991),s=a.i(162611);let t=s.m`
  :host {
    margin-top: ${({spacing:a})=>a["1"]};
  }
  wui-separator {
    margin: ${({spacing:a})=>a["3"]} calc(${({spacing:a})=>a["3"]} * -1)
      ${({spacing:a})=>a["2"]} calc(${({spacing:a})=>a["3"]} * -1);
    width: calc(100% + ${({spacing:a})=>a["3"]} * 2);
  }
`;var u=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let v=class extends i.f{constructor(){super(),this.unsubscribe=[],this.tabIdx=void 0,this.connectors=m.f.state.connectors,this.authConnector=this.connectors.find(a=>"AUTH"===a.type),this.remoteFeatures=f.f.state.remoteFeatures,this.isPwaLoading=!1,this.hasExceededUsageLimit=l.f.state.plan.hasExceededUsageLimit,this.unsubscribe.push(m.f.subscribeKey("connectors",a=>{this.connectors=a,this.authConnector=this.connectors.find(a=>"AUTH"===a.type)}),f.f.subscribeKey("remoteFeatures",a=>this.remoteFeatures=a))}connectedCallback(){super.connectedCallback(),this.handlePwaFrameLoad()}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let a=this.remoteFeatures?.socials||[],b=!!this.authConnector,d=a?.length,e="ConnectSocials"===o.f.state.view;return b&&d||e?(e&&!d&&(a=n.W.DEFAULT_SOCIALS),c.c` <wui-flex flexDirection="column" gap="2">
      ${a.map(a=>c.c`<wui-list-social
            @click=${()=>{this.onSocialClick(a)}}
            data-testid=${`social-selector-${a}`}
            name=${a}
            logo=${a}
            ?disabled=${this.isPwaLoading}
          ></wui-list-social>`)}
    </wui-flex>`):null}async onSocialClick(a){this.hasExceededUsageLimit?o.f.push("UsageExceeded"):a&&await (0,p.f)(a)}async handlePwaFrameLoad(){if(q.f.isPWA()){this.isPwaLoading=!0;try{this.authConnector?.provider instanceof r.f&&await this.authConnector.provider.init()}catch(a){k.f.open({displayMessage:"Error loading embedded wallet in PWA",debugMessage:a.message},"error")}finally{this.isPwaLoading=!1}}}};v.styles=t,u([(0,j.f)()],v.prototype,"tabIdx",void 0),u([(0,d.f)()],v.prototype,"connectors",void 0),u([(0,d.f)()],v.prototype,"authConnector",void 0),u([(0,d.f)()],v.prototype,"remoteFeatures",void 0),u([(0,d.f)()],v.prototype,"isPwaLoading",void 0),u([(0,d.f)()],v.prototype,"hasExceededUsageLimit",void 0),v=u([(0,h.f)("w3m-social-login-list")],v);let w=s.m`
  wui-flex {
    max-height: clamp(360px, 540px, 80vh);
    overflow: scroll;
    scrollbar-width: none;
    transition: opacity ${({durations:a})=>a.md}
      ${({easings:a})=>a["ease-out-power-1"]};
    will-change: opacity;
  }

  wui-flex::-webkit-scrollbar {
    display: none;
  }

  wui-flex.disabled {
    opacity: 0.3;
    pointer-events: none;
    user-select: none;
  }
`;var x=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let y=class extends b.f{constructor(){super(),this.unsubscribe=[],this.checked=g.f.state.isLegalCheckboxChecked,this.unsubscribe.push(g.f.subscribeKey("isLegalCheckboxChecked",a=>{this.checked=a}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let{termsConditionsUrl:a,privacyPolicyUrl:b}=f.f.state,d=f.f.state.features?.legalCheckbox,g=!!(a||b)&&!!d&&!this.checked;return c.c`
      <w3m-legal-checkbox></w3m-legal-checkbox>
      <wui-flex
        flexDirection="column"
        .padding=${["0","3","3","3"]}
        gap="01"
        class=${(0,e.f)(g?"disabled":void 0)}
      >
        <w3m-social-login-list tabIdx=${(0,e.f)(g?-1:void 0)}></w3m-social-login-list>
      </wui-flex>
    `}};y.styles=w,x([(0,d.f)()],y.prototype,"checked",void 0),y=x([(0,h.f)("w3m-connect-socials-view")],y),a.s(["W3mConnectSocialsView",0,y],897802);var z=b,A=a.i(960398),B=a.i(971080),C=a.i(653157),D=a.i(803468),E=a.i(811424),F=a.i(758331),G=a.i(639403);a.i(746650),a.i(595157),a.i(496969),a.i(249536);var H=a.i(535568),I=a.i(542904);let J=s.m`
  wui-logo {
    width: 80px;
    height: 80px;
    border-radius: ${({borderRadius:a})=>a["8"]};
  }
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
  wui-icon-box {
    position: absolute;
    right: calc(${({spacing:a})=>a["1"]} * -1);
    bottom: calc(${({spacing:a})=>a["1"]} * -1);
    opacity: 0;
    transform: scale(0.5);
    transition: all ${({easings:a})=>a["ease-out-power-2"]}
      ${({durations:a})=>a.lg};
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
  .capitalize {
    text-transform: capitalize;
  }
`;var K=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let L=class extends z.f{constructor(){super(),this.unsubscribe=[],this.socialProvider=A.f.getAccountData()?.socialProvider,this.socialWindow=A.f.getAccountData()?.socialWindow,this.error=!1,this.connecting=!1,this.message="Connect in the provider window",this.remoteFeatures=f.f.state.remoteFeatures,this.address=A.f.getAccountData()?.address,this.connectionsByNamespace=B.f.getConnections(A.f.state.activeChain),this.hasMultipleConnections=this.connectionsByNamespace.length>0,this.authConnector=m.f.getAuthConnector(),this.handleSocialConnection=async a=>{if(a.data?.resultUri)if(a.origin===I.f.SECURE_SITE_ORIGIN){window.removeEventListener("message",this.handleSocialConnection,!1);try{if(this.authConnector&&!this.connecting){this.connecting=!0;let b=this.parseURLError(a.data.resultUri);if(b)return void this.handleSocialError(b);this.closeSocialWindow(),this.updateMessage();let c=a.data.resultUri;this.socialProvider&&C.f.sendEvent({type:"track",event:"SOCIAL_LOGIN_REQUEST_USER_DATA",properties:{provider:this.socialProvider}}),await B.f.connectExternal({id:this.authConnector.id,type:this.authConnector.type,socialUri:c},this.authConnector.chain),this.socialProvider&&(F.f.setConnectedSocialProvider(this.socialProvider),C.f.sendEvent({type:"track",event:"SOCIAL_LOGIN_SUCCESS",properties:{provider:this.socialProvider}}))}}catch(a){this.error=!0,this.updateMessage(),this.socialProvider&&C.f.sendEvent({type:"track",event:"SOCIAL_LOGIN_ERROR",properties:{provider:this.socialProvider,message:q.f.parseError(a)}})}}else o.f.goBack(),E.f.showError("Untrusted Origin"),this.socialProvider&&C.f.sendEvent({type:"track",event:"SOCIAL_LOGIN_ERROR",properties:{provider:this.socialProvider,message:"Untrusted Origin"}})},H.f.EmbeddedWalletAbortController.signal.addEventListener("abort",()=>{this.closeSocialWindow()}),this.unsubscribe.push(A.f.subscribeChainProp("accountState",a=>{if(a&&(this.socialProvider=a.socialProvider,a.socialWindow&&(this.socialWindow=a.socialWindow),a.address)){let b=this.remoteFeatures?.multiWallet;a.address!==this.address&&(this.hasMultipleConnections&&b?(o.f.replace("ProfileWallets"),E.f.showSuccess("New Wallet Added"),this.address=a.address):(D.f.state.open||f.f.state.enableEmbedded)&&D.f.close())}}),f.f.subscribeKey("remoteFeatures",a=>{this.remoteFeatures=a})),this.authConnector&&this.connectSocial()}disconnectedCallback(){this.unsubscribe.forEach(a=>a()),window.removeEventListener("message",this.handleSocialConnection,!1),A.f.state.activeCaipAddress||!this.socialProvider||this.connecting||C.f.sendEvent({type:"track",event:"SOCIAL_LOGIN_CANCELED",properties:{provider:this.socialProvider}}),this.closeSocialWindow()}render(){return c.c`
      <wui-flex
        data-error=${(0,e.f)(this.error)}
        flexDirection="column"
        alignItems="center"
        .padding=${["10","5","5","5"]}
        gap="6"
      >
        <wui-flex justifyContent="center" alignItems="center">
          <wui-logo logo=${(0,e.f)(this.socialProvider)}></wui-logo>
          ${this.error?null:this.loaderTemplate()}
          <wui-icon-box color="error" icon="close" size="sm"></wui-icon-box>
        </wui-flex>
        <wui-flex flexDirection="column" alignItems="center" gap="2">
          <wui-text align="center" variant="lg-medium" color="primary"
            >Log in with
            <span class="capitalize">${this.socialProvider??"Social"}</span></wui-text
          >
          <wui-text align="center" variant="lg-regular" color=${this.error?"error":"secondary"}
            >${this.message}</wui-text
          ></wui-flex
        >
      </wui-flex>
    `}loaderTemplate(){let a=G.f.state.themeVariables["--w3m-border-radius-master"],b=a?parseInt(a.replace("px",""),10):4;return c.c`<wui-loading-thumbnail radius=${9*b}></wui-loading-thumbnail>`}parseURLError(a){try{let b="error=",c=a.indexOf(b);if(-1===c)return null;return a.substring(c+b.length)}catch{return null}}connectSocial(){let a=setInterval(()=>{this.socialWindow?.closed&&(this.connecting||"ConnectingSocial"!==o.f.state.view||o.f.goBack(),clearInterval(a))},1e3);window.addEventListener("message",this.handleSocialConnection,!1)}updateMessage(){this.error?this.message="Something went wrong":this.connecting?this.message="Retrieving user data":this.message="Connect in the provider window"}handleSocialError(a){this.error=!0,this.updateMessage(),this.socialProvider&&C.f.sendEvent({type:"track",event:"SOCIAL_LOGIN_ERROR",properties:{provider:this.socialProvider,message:a}}),this.closeSocialWindow()}closeSocialWindow(){this.socialWindow&&(this.socialWindow.close(),A.f.setAccountProp("socialWindow",void 0,A.f.state.activeChain))}};L.styles=J,K([(0,d.f)()],L.prototype,"socialProvider",void 0),K([(0,d.f)()],L.prototype,"socialWindow",void 0),K([(0,d.f)()],L.prototype,"error",void 0),K([(0,d.f)()],L.prototype,"connecting",void 0),K([(0,d.f)()],L.prototype,"message",void 0),K([(0,d.f)()],L.prototype,"remoteFeatures",void 0),L=K([(0,h.f)("w3m-connecting-social-view")],L),a.s(["W3mConnectingSocialView",0,L],384803);var M=b,N=a.i(218454);a.i(534420),a.i(443452),a.i(732965),a.i(780313);let O=s.m`
  wui-shimmer {
    width: 100%;
    aspect-ratio: 1 / 1;
    border-radius: ${({borderRadius:a})=>a[4]};
  }

  wui-qr-code {
    opacity: 0;
    animation-duration: ${({durations:a})=>a.xl};
    animation-timing-function: ${({easings:a})=>a["ease-out-power-2"]};
    animation-name: fade-in;
    animation-fill-mode: forwards;
  }

  wui-logo {
    width: 80px;
    height: 80px;
    border-radius: ${({borderRadius:a})=>a["8"]};
  }

  wui-flex:first-child:not(:only-child) {
    position: relative;
  }

  wui-loading-thumbnail {
    position: absolute;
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

  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;var P=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let Q=class extends M.f{constructor(){super(),this.unsubscribe=[],this.timeout=void 0,this.socialProvider=A.f.getAccountData()?.socialProvider,this.uri=A.f.getAccountData()?.farcasterUrl,this.ready=!1,this.loading=!1,this.remoteFeatures=f.f.state.remoteFeatures,this.authConnector=m.f.getAuthConnector(),this.forceUpdate=()=>{this.requestUpdate()},this.unsubscribe.push(A.f.subscribeChainProp("accountState",a=>{this.socialProvider=a?.socialProvider,this.uri=a?.farcasterUrl,this.connectFarcaster()}),f.f.subscribeKey("remoteFeatures",a=>{this.remoteFeatures=a})),window.addEventListener("resize",this.forceUpdate)}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.timeout),window.removeEventListener("resize",this.forceUpdate),!A.f.state.activeCaipAddress&&this.socialProvider&&(this.uri||this.loading)&&C.f.sendEvent({type:"track",event:"SOCIAL_LOGIN_CANCELED",properties:{provider:this.socialProvider}})}render(){return this.onRenderProxy(),c.c`${this.platformTemplate()}`}platformTemplate(){return q.f.isMobile()?c.c`${this.mobileTemplate()}`:c.c`${this.desktopTemplate()}`}desktopTemplate(){return this.loading?c.c`${this.loadingTemplate()}`:c.c`${this.qrTemplate()}`}qrTemplate(){return c.c` <wui-flex
      flexDirection="column"
      alignItems="center"
      .padding=${["0","5","5","5"]}
      gap="5"
    >
      <wui-shimmer width="100%"> ${this.qrCodeTemplate()} </wui-shimmer>

      <wui-text variant="lg-medium" color="primary"> Scan this QR Code with your phone </wui-text>
      ${this.copyTemplate()}
    </wui-flex>`}loadingTemplate(){return c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        .padding=${["5","5","5","5"]}
        gap="5"
      >
        <wui-flex justifyContent="center" alignItems="center">
          <wui-logo logo="farcaster"></wui-logo>
          ${this.loaderTemplate()}
          <wui-icon-box color="error" icon="close" size="sm"></wui-icon-box>
        </wui-flex>
        <wui-flex flexDirection="column" alignItems="center" gap="2">
          <wui-text align="center" variant="md-medium" color="primary">
            Loading user data
          </wui-text>
          <wui-text align="center" variant="sm-regular" color="secondary">
            Please wait a moment while we load your data.
          </wui-text>
        </wui-flex>
      </wui-flex>
    `}mobileTemplate(){return c.c` <wui-flex
      flexDirection="column"
      alignItems="center"
      .padding=${["10","5","5","5"]}
      gap="5"
    >
      <wui-flex justifyContent="center" alignItems="center">
        <wui-logo logo="farcaster"></wui-logo>
        ${this.loaderTemplate()}
        <wui-icon-box
          color="error"
          icon="close"
          size="sm"
        ></wui-icon-box>
      </wui-flex>
      <wui-flex flexDirection="column" alignItems="center" gap="2">
        <wui-text align="center" variant="md-medium" color="primary"
          >Continue in Farcaster</span></wui-text
        >
        <wui-text align="center" variant="sm-regular" color="secondary"
          >Accept connection request in the app</wui-text
        ></wui-flex
      >
      ${this.mobileLinkTemplate()}
    </wui-flex>`}loaderTemplate(){let a=G.f.state.themeVariables["--w3m-border-radius-master"],b=a?parseInt(a.replace("px",""),10):4;return c.c`<wui-loading-thumbnail radius=${9*b}></wui-loading-thumbnail>`}async connectFarcaster(){if(this.authConnector)try{await this.authConnector?.provider.connectFarcaster(),this.socialProvider&&(F.f.setConnectedSocialProvider(this.socialProvider),C.f.sendEvent({type:"track",event:"SOCIAL_LOGIN_REQUEST_USER_DATA",properties:{provider:this.socialProvider}})),this.loading=!0;let a=B.f.getConnections(this.authConnector.chain).length>0;await B.f.connectExternal(this.authConnector,this.authConnector.chain);let b=this.remoteFeatures?.multiWallet;this.socialProvider&&C.f.sendEvent({type:"track",event:"SOCIAL_LOGIN_SUCCESS",properties:{provider:this.socialProvider}}),this.loading=!1,(!f.f.state.siwx||await N.f.isAuthenticated())&&(a&&b?(o.f.replace("ProfileWallets"),E.f.showSuccess("New Wallet Added")):D.f.close())}catch(a){this.socialProvider&&C.f.sendEvent({type:"track",event:"SOCIAL_LOGIN_ERROR",properties:{provider:this.socialProvider,message:q.f.parseError(a)}}),o.f.goBack(),E.f.showError(a)}}mobileLinkTemplate(){return c.c`<wui-button
      size="md"
      ?loading=${this.loading}
      ?disabled=${!this.uri||this.loading}
      @click=${()=>{this.uri&&q.f.openHref(this.uri,"_blank")}}
    >
      Open farcaster</wui-button
    >`}onRenderProxy(){!this.ready&&this.uri&&(this.timeout=setTimeout(()=>{this.ready=!0},200))}qrCodeTemplate(){if(!this.uri||!this.ready)return null;let a=this.getBoundingClientRect().width-40,b=G.f.state.themeVariables["--apkt-qr-color"]??G.f.state.themeVariables["--w3m-qr-color"];return c.c` <wui-qr-code
      size=${a}
      theme=${G.f.state.themeMode}
      uri=${this.uri}
      ?farcaster=${!0}
      data-testid="wui-qr-code"
      color=${(0,e.f)(b)}
    ></wui-qr-code>`}copyTemplate(){let a=!this.uri||!this.ready;return c.c`<wui-button
      .disabled=${a}
      @click=${this.onCopyUri}
      variant="neutral-secondary"
      size="sm"
      data-testid="copy-wc2-uri"
    >
      <wui-icon size="sm" color="default" slot="iconRight" name="copy"></wui-icon>
      Copy link
    </wui-button>`}onCopyUri(){try{this.uri&&(q.f.copyToClopboard(this.uri),E.f.showSuccess("Link copied"))}catch{E.f.showError("Failed to copy")}}};Q.styles=O,P([(0,d.f)()],Q.prototype,"socialProvider",void 0),P([(0,d.f)()],Q.prototype,"uri",void 0),P([(0,d.f)()],Q.prototype,"ready",void 0),P([(0,d.f)()],Q.prototype,"loading",void 0),P([(0,d.f)()],Q.prototype,"remoteFeatures",void 0),Q=P([(0,h.f)("w3m-connecting-farcaster-view")],Q),a.s(["W3mConnectingFarcasterView",0,Q],901728),a.i(897802),a.i(384803),a.i(901728),a.s(["W3mConnectSocialsView",0,y,"W3mConnectingFarcasterView",0,Q,"W3mConnectingSocialView",0,L],863166)}]);