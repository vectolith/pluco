(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,910842,90344,612639,669783,108201,64077,667772,744216,569962,505676,317016,843476,516519,427159,149566,a=>{a.i(237287),a.i(972801),a.i(885873),a.i(619295),a.i(465487),a.i(590404),a.i(269311),a.i(979890),a.i(674950),a.i(107337),a.i(210149),a.i(28218),a.i(217283),a.i(904356),a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119),e=a.i(56350),f=a.i(683075),g=a.i(592279),h=a.i(960398),i=a.i(971080),j=a.i(227302),k=a.i(653157),l=a.i(411249),m=a.i(803468),n=a.i(82283),o=a.i(221728),p=a.i(811424);a.i(404041);var q=a.i(645975),r=a.i(334523),s=b;a.i(62238),a.i(359072);var t=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let u=class extends s.f{constructor(){super(...arguments),this.platformTabs=[],this.unsubscribe=[],this.platforms=[],this.onSelectPlatfrom=void 0}disconnectCallback(){this.unsubscribe.forEach(a=>a())}render(){let a=this.generateTabs();return c.c`
      <wui-flex justifyContent="center" .padding=${["0","0","4","0"]}>
        <wui-tabs .tabs=${a} .onTabChange=${this.onTabChange.bind(this)}></wui-tabs>
      </wui-flex>
    `}generateTabs(){let a=this.platforms.map(a=>{if("browser"===a)return{label:"Browser",icon:"extension",platform:"browser"};if("mobile"===a)return{label:"Mobile",icon:"mobile",platform:"mobile"};if("qrcode"===a)return{label:"Mobile",icon:"mobile",platform:"qrcode"};if("web"===a)return{label:"Webapp",icon:"browser",platform:"web"};if("desktop"===a)return{label:"Desktop",icon:"desktop",platform:"desktop"};return{label:"Browser",icon:"extension",platform:"unsupported"}});return this.platformTabs=a.map(({platform:a})=>a),a}onTabChange(a){let b=this.platformTabs[a];b&&this.onSelectPlatfrom?.(b)}};t([(0,d.f)({type:Array})],u.prototype,"platforms",void 0),t([(0,d.f)()],u.prototype,"onSelectPlatfrom",void 0),u=t([(0,q.f)("w3m-connecting-header")],u);var v=a.i(149454),w=a.i(218454),x=a.i(181557);let y=class extends x.f{constructor(){if(super(),!this.wallet)throw Error("w3m-connecting-wc-browser: No wallet provided");this.onConnect=this.onConnectProxy.bind(this),this.onAutoConnect=this.onConnectProxy.bind(this),k.f.sendEvent({type:"track",event:"SELECT_WALLET",properties:{name:this.wallet.name,platform:"browser",displayIndex:this.wallet?.display_index,walletRank:this.wallet.order,view:o.f.state.view}})}async onConnectProxy(){try{this.error=!1;let{connectors:a}=v.f.state,b=a.find(a=>"ANNOUNCED"===a.type&&a.info?.rdns===this.wallet?.rdns||"INJECTED"===a.type||a.name===this.wallet?.name);if(b)await i.f.connectExternal(b,b.chain);else throw Error("w3m-connecting-wc-browser: No connector found");(!n.f.state.siwx||await w.f.isAuthenticated())&&m.f.close()}catch(a){a instanceof g.v&&a.originalName===f.Y.PROVIDER_RPC_ERROR_NAME.USER_REJECTED_REQUEST?k.f.sendEvent({type:"track",event:"USER_REJECTED",properties:{message:a.message}}):k.f.sendEvent({type:"track",event:"CONNECT_ERROR",properties:{message:a?.message??"Unknown"}}),this.error=!0}}};y=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("w3m-connecting-wc-browser")],y);var z=x;let A=class extends z.f{constructor(){if(super(),!this.wallet)throw Error("w3m-connecting-wc-desktop: No wallet provided");this.onConnect=this.onConnectProxy.bind(this),this.onRender=this.onRenderProxy.bind(this),k.f.sendEvent({type:"track",event:"SELECT_WALLET",properties:{name:this.wallet.name,platform:"desktop",displayIndex:this.wallet?.display_index,walletRank:this.wallet.order,view:o.f.state.view}})}onRenderProxy(){!this.ready&&this.uri&&(this.ready=!0,this.onConnect?.())}onConnectProxy(){if(this.wallet?.desktop_link&&this.uri)try{this.error=!1;let{desktop_link:a,name:b}=this.wallet,{redirect:c,href:d}=j.f.formatNativeUrl(a,this.uri);i.f.setWcLinking({name:b,href:d}),i.f.setRecentWallet(this.wallet),j.f.openHref(c,"_blank")}catch{this.error=!0}}};A=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("w3m-connecting-wc-desktop")],A);var B=a.i(210087),C=a.i(360334),D=x,E=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let F=class extends D.f{constructor(){if(super(),this.btnLabelTimeout=void 0,this.redirectDeeplink=void 0,this.redirectUniversalLink=void 0,this.target=void 0,this.preferUniversalLinks=n.f.state.experimental_preferUniversalLinks,this.isLoading=!0,this.onConnect=()=>{B.f.onConnectMobile(this.wallet)},!this.wallet)throw Error("w3m-connecting-wc-mobile: No wallet provided");this.secondaryBtnLabel="Open",this.secondaryLabel=C.W.CONNECT_LABELS.MOBILE,this.secondaryBtnIcon="externalLink",this.onHandleURI(),this.unsubscribe.push(i.f.subscribeKey("wcUri",()=>{this.onHandleURI()})),k.f.sendEvent({type:"track",event:"SELECT_WALLET",properties:{name:this.wallet.name,platform:"mobile",displayIndex:this.wallet?.display_index,walletRank:this.wallet.order,view:o.f.state.view}})}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.btnLabelTimeout)}onHandleURI(){this.isLoading=!this.uri,!this.ready&&this.uri&&(this.ready=!0,this.onConnect?.())}onTryAgain(){i.f.setWcError(!1),this.onConnect?.()}};E([(0,e.f)()],F.prototype,"redirectDeeplink",void 0),E([(0,e.f)()],F.prototype,"redirectUniversalLink",void 0),E([(0,e.f)()],F.prototype,"target",void 0),E([(0,e.f)()],F.prototype,"preferUniversalLinks",void 0),E([(0,e.f)()],F.prototype,"isLoading",void 0),F=E([(0,q.f)("w3m-connecting-wc-mobile")],F),a.i(234051);var G=a.i(829389),H=a.i(436220),I=a.i(639403);a.i(443452),a.i(210380),a.i(732965),a.i(780313),a.i(249536),a.i(803596);var J=x;a.i(121121);var K=a.i(162611);let L=K.m`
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

  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;var M=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let N=class extends J.f{constructor(){super(),this.basic=!1}firstUpdated(){this.basic||k.f.sendEvent({type:"track",event:"SELECT_WALLET",properties:{name:this.wallet?.name??"WalletConnect",platform:"qrcode",displayIndex:this.wallet?.display_index,walletRank:this.wallet?.order,view:o.f.state.view}})}disconnectedCallback(){super.disconnectedCallback(),this.unsubscribe?.forEach(a=>a())}render(){return this.onRenderProxy(),c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        .padding=${["0","5","5","5"]}
        gap="5"
      >
        <wui-shimmer width="100%"> ${this.qrCodeTemplate()} </wui-shimmer>
        <wui-text variant="lg-medium" color="primary"> Scan this QR Code with your phone </wui-text>
        ${this.copyTemplate()}
      </wui-flex>
      <w3m-mobile-download-links .wallet=${this.wallet}></w3m-mobile-download-links>
    `}onRenderProxy(){!this.ready&&this.uri&&(this.ready=!0)}qrCodeTemplate(){if(!this.uri||!this.ready)return null;let a=this.wallet?this.wallet.name:void 0;i.f.setWcLinking(void 0),i.f.setRecentWallet(this.wallet);let b=I.f.state.themeVariables["--apkt-qr-color"]??I.f.state.themeVariables["--w3m-qr-color"];return c.c` <wui-qr-code
      theme=${I.f.state.themeMode}
      uri=${this.uri}
      imageSrc=${(0,G.f)(H.f.getWalletImage(this.wallet))}
      color=${(0,G.f)(b)}
      alt=${(0,G.f)(a)}
      data-testid="wui-qr-code"
    ></wui-qr-code>`}copyTemplate(){let a=!this.uri||!this.ready;return c.c`<wui-button
      .disabled=${a}
      @click=${this.onCopyUri}
      variant="neutral-secondary"
      size="sm"
      data-testid="copy-wc2-uri"
    >
      Copy link
      <wui-icon size="sm" color="inherit" name="copy" slot="iconRight"></wui-icon>
    </wui-button>`}};N.styles=L,M([(0,d.f)({type:Boolean})],N.prototype,"basic",void 0),N=M([(0,q.f)("w3m-connecting-wc-qrcode")],N);var O=b;a.i(956303);let P=class extends O.f{constructor(){if(super(),this.wallet=o.f.state.data?.wallet,!this.wallet)throw Error("w3m-connecting-wc-unsupported: No wallet provided");k.f.sendEvent({type:"track",event:"SELECT_WALLET",properties:{name:this.wallet.name,platform:"browser",displayIndex:this.wallet?.display_index,walletRank:this.wallet?.order,view:o.f.state.view}})}render(){return c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        .padding=${["10","5","5","5"]}
        gap="5"
      >
        <wui-wallet-image
          size="lg"
          imageSrc=${(0,G.f)(H.f.getWalletImage(this.wallet))}
        ></wui-wallet-image>

        <wui-text variant="md-regular" color="primary">Not Detected</wui-text>
      </wui-flex>

      <w3m-mobile-download-links .wallet=${this.wallet}></w3m-mobile-download-links>
    `}};P=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("w3m-connecting-wc-unsupported")],P);var Q=x,R=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let S=class extends Q.f{constructor(){if(super(),this.isLoading=!0,!this.wallet)throw Error("w3m-connecting-wc-web: No wallet provided");this.onConnect=this.onConnectProxy.bind(this),this.secondaryBtnLabel="Open",this.secondaryLabel=C.W.CONNECT_LABELS.MOBILE,this.secondaryBtnIcon="externalLink",this.updateLoadingState(),this.unsubscribe.push(i.f.subscribeKey("wcUri",()=>{this.updateLoadingState()})),k.f.sendEvent({type:"track",event:"SELECT_WALLET",properties:{name:this.wallet.name,platform:"web",displayIndex:this.wallet?.display_index,walletRank:this.wallet?.order,view:o.f.state.view}})}updateLoadingState(){this.isLoading=!this.uri}onConnectProxy(){if(this.wallet?.webapp_link&&this.uri)try{this.error=!1;let{webapp_link:a,name:b}=this.wallet,{redirect:c,href:d}=j.f.formatUniversalUrl(a,this.uri);i.f.setWcLinking({name:b,href:d}),i.f.setRecentWallet(this.wallet),j.f.openHref(c,"_blank")}catch{this.error=!0}}};R([(0,e.f)()],S.prototype,"isLoading",void 0),S=R([(0,q.f)("w3m-connecting-wc-web")],S);let T=K.m`
  :host([data-mobile-fullscreen='true']) {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  :host([data-mobile-fullscreen='true']) wui-ux-by-reown {
    margin-top: auto;
  }
`;var U=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let V=class extends b.f{constructor(){super(),this.wallet=o.f.state.data?.wallet,this.unsubscribe=[],this.platform=void 0,this.platforms=[],this.isSiwxEnabled=!!n.f.state.siwx,this.remoteFeatures=n.f.state.remoteFeatures,this.displayBranding=!0,this.basic=!1,this.determinePlatforms(),this.initializeConnection(),this.unsubscribe.push(n.f.subscribeKey("remoteFeatures",a=>this.remoteFeatures=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return n.f.state.enableMobileFullScreen&&this.setAttribute("data-mobile-fullscreen","true"),c.c`
      ${this.headerTemplate()}
      <div class="platform-container">${this.platformTemplate()}</div>
      ${this.reownBrandingTemplate()}
    `}reownBrandingTemplate(){return this.remoteFeatures?.reownBranding&&this.displayBranding?c.c`<wui-ux-by-reown></wui-ux-by-reown>`:null}async initializeConnection(a=!1){if("browser"!==this.platform&&(!n.f.state.manualWCControl||a))try{let{wcPairingExpiry:b,status:c}=i.f.state,{redirectView:d}=o.f.state.data??{};if(a||n.f.state.enableEmbedded||j.f.isPairingExpired(b)||"connecting"===c){let a=i.f.getConnections(h.f.state.activeChain),b=this.remoteFeatures?.multiWallet,c=a.length>0;await i.f.connectWalletConnect({cache:"never"}),this.isSiwxEnabled||(c&&b?(o.f.replace("ProfileWallets"),p.f.showSuccess("New Wallet Added")):d?o.f.replace(d):m.f.close())}}catch(a){if(a instanceof Error&&a.message.includes("An error occurred when attempting to switch chain")&&!n.f.state.enableNetworkSwitch&&h.f.state.activeChain){h.f.setActiveCaipNetwork(r.f.getUnsupportedNetwork(`${h.f.state.activeChain}:${h.f.state.activeCaipNetwork?.id}`)),h.f.showUnsupportedChainUI();return}a instanceof g.v&&a.originalName===f.Y.PROVIDER_RPC_ERROR_NAME.USER_REJECTED_REQUEST?k.f.sendEvent({type:"track",event:"USER_REJECTED",properties:{message:a.message}}):k.f.sendEvent({type:"track",event:"CONNECT_ERROR",properties:{message:a?.message??"Unknown"}}),i.f.setWcError(!0),p.f.showError(a.message??"Connection error"),i.f.resetWcConnection(),o.f.goBack()}}determinePlatforms(){if(!this.wallet){this.platforms.push("qrcode"),this.platform="qrcode";return}if(this.platform)return;let{mobile_link:a,desktop_link:b,webapp_link:c,injected:d,rdns:e}=this.wallet,f=d?.map(({injected_id:a})=>a).filter(Boolean),g=[...e?[e]:f??[]],k=!n.f.state.isUniversalProvider&&g.length,m=i.f.checkInstalled(g),o=k&&m,p=b&&!j.f.isMobile();o&&!h.f.state.noAdapters&&this.platforms.push("browser"),a&&this.platforms.push(j.f.isMobile()?"mobile":"qrcode"),c&&this.platforms.push("web"),p&&this.platforms.push("desktop");let q=l.z.isCustomDeeplinkWallet(this.wallet.id,h.f.state.activeChain);o||!k||h.f.state.noAdapters||q||this.platforms.push("unsupported"),this.platform=this.platforms[0]}platformTemplate(){switch(this.platform){case"browser":return c.c`<w3m-connecting-wc-browser></w3m-connecting-wc-browser>`;case"web":return c.c`<w3m-connecting-wc-web></w3m-connecting-wc-web>`;case"desktop":return c.c`
          <w3m-connecting-wc-desktop .onRetry=${()=>this.initializeConnection(!0)}>
          </w3m-connecting-wc-desktop>
        `;case"mobile":return c.c`
          <w3m-connecting-wc-mobile isMobile .onRetry=${()=>this.initializeConnection(!0)}>
          </w3m-connecting-wc-mobile>
        `;case"qrcode":return c.c`<w3m-connecting-wc-qrcode ?basic=${this.basic}></w3m-connecting-wc-qrcode>`;default:return c.c`<w3m-connecting-wc-unsupported></w3m-connecting-wc-unsupported>`}}headerTemplate(){return this.platforms.length>1?c.c`
      <w3m-connecting-header
        .platforms=${this.platforms}
        .onSelectPlatfrom=${this.onSelectPlatform.bind(this)}
      >
      </w3m-connecting-header>
    `:null}async onSelectPlatform(a){let b=this.shadowRoot?.querySelector("div");b&&(await b.animate([{opacity:1},{opacity:0}],{duration:200,fill:"forwards",easing:"ease"}).finished,this.platform=a,b.animate([{opacity:0},{opacity:1}],{duration:200,fill:"forwards",easing:"ease"}))}};V.styles=T,U([(0,e.f)()],V.prototype,"platform",void 0),U([(0,e.f)()],V.prototype,"platforms",void 0),U([(0,e.f)()],V.prototype,"isSiwxEnabled",void 0),U([(0,e.f)()],V.prototype,"remoteFeatures",void 0),U([(0,d.f)({type:Boolean})],V.prototype,"displayBranding",void 0),U([(0,d.f)({type:Boolean})],V.prototype,"basic",void 0),V=U([(0,q.f)("w3m-connecting-wc-view")],V),a.s(["W3mConnectingWcView",0,V],90344);var W=b,X=a.i(886259),Y=a.i(758331);a.i(903134),a.i(212605);var Z=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let $=class extends W.f{constructor(){super(),this.unsubscribe=[],this.isMobile=j.f.isMobile(),this.remoteFeatures=n.f.state.remoteFeatures,this.unsubscribe.push(n.f.subscribeKey("remoteFeatures",a=>this.remoteFeatures=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){if(this.isMobile){let{featured:a,recommended:b}=X.f.state,{customWallets:d}=n.f.state,e=Y.f.getRecentWallets(),f=a.length||b.length||d?.length||e.length;return c.c`<wui-flex flexDirection="column" gap="2" .margin=${["1","3","3","3"]}>
        ${f?c.c`<w3m-connector-list></w3m-connector-list>`:null}
        <w3m-all-wallets-widget></w3m-all-wallets-widget>
      </wui-flex>`}return c.c`<wui-flex flexDirection="column" .padding=${["0","0","4","0"]}>
        <w3m-connecting-wc-view ?basic=${!0} .displayBranding=${!1}></w3m-connecting-wc-view>
        <wui-flex flexDirection="column" .padding=${["0","3","0","3"]}>
          <w3m-all-wallets-widget></w3m-all-wallets-widget>
        </wui-flex>
      </wui-flex>
      ${this.reownBrandingTemplate()} `}reownBrandingTemplate(){return this.remoteFeatures?.reownBranding?c.c` <wui-flex flexDirection="column" .padding=${["1","0","1","0"]}>
      <wui-ux-by-reown></wui-ux-by-reown>
    </wui-flex>`:null}};Z([(0,e.f)()],$.prototype,"isMobile",void 0),Z([(0,e.f)()],$.prototype,"remoteFeatures",void 0),$=Z([(0,q.f)("w3m-connecting-wc-basic-view")],$),a.s(["W3mConnectingWcBasicView",0,$],612639);var _=b,aa=a.i(576599),ab=a.i(564126);a.i(534420),a.i(746650);var ac=a.i(979484),ad=a.i(315193);let ae=ad.m`
  .continue-button-container {
    width: 100%;
  }
`;var af=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let ag=class extends _.f{constructor(){super(...arguments),this.loading=!1}render(){return c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        gap="6"
        .padding=${["0","0","4","0"]}
      >
        ${this.onboardingTemplate()} ${this.buttonsTemplate()}
        <wui-link
          @click=${()=>{j.f.openHref(aa.f.URLS.FAQ,"_blank")}}
        >
          Learn more about names
          <wui-icon color="inherit" slot="iconRight" name="externalLink"></wui-icon>
        </wui-link>
      </wui-flex>
    `}onboardingTemplate(){return c.c` <wui-flex
      flexDirection="column"
      gap="6"
      alignItems="center"
      .padding=${["0","6","0","6"]}
    >
      <wui-flex gap="3" alignItems="center" justifyContent="center">
        <wui-icon-box icon="id" size="xl" iconSize="xxl" color="default"></wui-icon-box>
      </wui-flex>
      <wui-flex flexDirection="column" alignItems="center" gap="3">
        <wui-text align="center" variant="lg-medium" color="primary">
          Choose your account name
        </wui-text>
        <wui-text align="center" variant="md-regular" color="primary">
          Finally say goodbye to 0x addresses, name your account to make it easier to exchange
          assets
        </wui-text>
      </wui-flex>
    </wui-flex>`}buttonsTemplate(){return c.c`<wui-flex
      .padding=${["0","8","0","8"]}
      gap="3"
      class="continue-button-container"
    >
      <wui-button
        fullWidth
        .loading=${this.loading}
        size="lg"
        borderRadius="xs"
        @click=${this.handleContinue.bind(this)}
        >Choose name
      </wui-button>
    </wui-flex>`}handleContinue(){o.f.push("RegisterAccountName"),k.f.sendEvent({type:"track",event:"OPEN_ENS_FLOW",properties:{isSmartAccount:(0,ab.P)(h.f.state.activeChain)===ac.P.ACCOUNT_TYPES.SMART_ACCOUNT}})}};ag.styles=ae,af([(0,e.f)()],ag.prototype,"loading",void 0),ag=af([(0,q.f)("w3m-choose-account-name-view")],ag),a.s(["W3mChooseAccountNameView",0,ag],669783);var ah=b;a.i(143053);let ai=class extends ah.f{constructor(){super(...arguments),this.wallet=o.f.state.data?.wallet}render(){if(!this.wallet)throw Error("w3m-downloads-view");return c.c`
      <wui-flex gap="2" flexDirection="column" .padding=${["3","3","4","3"]}>
        ${this.chromeTemplate()} ${this.iosTemplate()} ${this.androidTemplate()}
        ${this.homepageTemplate()}
      </wui-flex>
    `}chromeTemplate(){return this.wallet?.chrome_store?c.c`<wui-list-item
      variant="icon"
      icon="chromeStore"
      iconVariant="square"
      @click=${this.onChromeStore.bind(this)}
      chevron
    >
      <wui-text variant="md-medium" color="primary">Chrome Extension</wui-text>
    </wui-list-item>`:null}iosTemplate(){return this.wallet?.app_store?c.c`<wui-list-item
      variant="icon"
      icon="appStore"
      iconVariant="square"
      @click=${this.onAppStore.bind(this)}
      chevron
    >
      <wui-text variant="md-medium" color="primary">iOS App</wui-text>
    </wui-list-item>`:null}androidTemplate(){return this.wallet?.play_store?c.c`<wui-list-item
      variant="icon"
      icon="playStore"
      iconVariant="square"
      @click=${this.onPlayStore.bind(this)}
      chevron
    >
      <wui-text variant="md-medium" color="primary">Android App</wui-text>
    </wui-list-item>`:null}homepageTemplate(){return this.wallet?.homepage?c.c`
      <wui-list-item
        variant="icon"
        icon="browser"
        iconVariant="square-blue"
        @click=${this.onHomePage.bind(this)}
        chevron
      >
        <wui-text variant="md-medium" color="primary">Website</wui-text>
      </wui-list-item>
    `:null}openStore(a){a.href&&this.wallet&&(k.f.sendEvent({type:"track",event:"GET_WALLET",properties:{name:this.wallet.name,walletRank:this.wallet.order,explorerId:this.wallet.id,type:a.type}}),j.f.openHref(a.href,"_blank"))}onChromeStore(){this.wallet?.chrome_store&&this.openStore({href:this.wallet.chrome_store,type:"chrome_store"})}onAppStore(){this.wallet?.app_store&&this.openStore({href:this.wallet.app_store,type:"app_store"})}onPlayStore(){this.wallet?.play_store&&this.openStore({href:this.wallet.play_store,type:"play_store"})}onHomePage(){this.wallet?.homepage&&this.openStore({href:this.wallet.homepage,type:"homepage"})}};ai=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("w3m-downloads-view")],ai),a.s(["W3mDownloadsView",0,ai],108201);var aj=b;let ak=class extends aj.f{render(){return c.c`
      <wui-flex flexDirection="column" .padding=${["0","3","3","3"]} gap="2">
        ${this.recommendedWalletsTemplate()}
        <w3m-list-wallet
          name="Explore all"
          showAllWallets
          walletIcon="allWallets"
          icon="externalLink"
          size="sm"
          @click=${()=>{j.f.openHref("https://walletguide.walletconnect.com/","_blank")}}
        ></w3m-list-wallet>
      </wui-flex>
    `}recommendedWalletsTemplate(){let{recommended:a,featured:b}=X.f.state,{customWallets:d}=n.f.state;return[...b,...d??[],...a].slice(0,4).map((a,b)=>c.c`
        <w3m-list-wallet
          displayIndex=${b}
          name=${a.name??"Unknown"}
          tagVariant="accent"
          size="sm"
          imageSrc=${(0,G.f)(H.f.getWalletImage(a))}
          @click=${()=>{this.onWalletClick(a)}}
        ></w3m-list-wallet>
      `)}onWalletClick(a){k.f.sendEvent({type:"track",event:"GET_WALLET",properties:{name:a.name,walletRank:void 0,explorerId:a.id,type:"homepage"}}),j.f.openHref(a.homepage??"https://walletguide.walletconnect.com","_blank")}};ak=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("w3m-get-wallet-view")],ak),a.s(["W3mGetWalletView",0,ak],64077);var al=b,am=b;a.i(357650);var an=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let ao=class extends am.f{constructor(){super(...arguments),this.data=[]}render(){return c.c`
      <wui-flex flexDirection="column" alignItems="center" gap="4">
        ${this.data.map(a=>c.c`
            <wui-flex flexDirection="column" alignItems="center" gap="5">
              <wui-flex flexDirection="row" justifyContent="center" gap="1">
                ${a.images.map(a=>c.c`<wui-visual size="sm" name=${a}></wui-visual>`)}
              </wui-flex>
            </wui-flex>
            <wui-flex flexDirection="column" alignItems="center" gap="1">
              <wui-text variant="md-regular" color="primary" align="center">${a.title}</wui-text>
              <wui-text variant="sm-regular" color="secondary" align="center"
                >${a.text}</wui-text
              >
            </wui-flex>
          `)}
      </wui-flex>
    `}};an([(0,d.f)({type:Array})],ao.prototype,"data",void 0),ao=an([(0,q.f)("w3m-help-widget")],ao);let ap=[{images:["login","profile","lock"],title:"One login for all of web3",text:"Log in to any app by connecting your wallet. Say goodbye to countless passwords!"},{images:["defi","nft","eth"],title:"A home for your digital assets",text:"A wallet lets you store, send and receive digital assets like cryptocurrencies and NFTs."},{images:["browser","noun","dao"],title:"Your gateway to a new web",text:"With your wallet, you can explore and interact with DeFi, NFTs, DAOs, and much more."}],aq=class extends al.f{render(){return c.c`
      <wui-flex
        flexDirection="column"
        .padding=${["6","5","5","5"]}
        alignItems="center"
        gap="5"
      >
        <w3m-help-widget .data=${ap}></w3m-help-widget>
        <wui-button variant="accent-primary" size="md" @click=${this.onGetWallet.bind(this)}>
          <wui-icon color="inherit" slot="iconLeft" name="wallet"></wui-icon>
          Get a wallet
        </wui-button>
      </wui-flex>
    `}onGetWallet(){k.f.sendEvent({type:"track",event:"CLICK_GET_WALLET_HELP"}),o.f.push("GetWallet")}};aq=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("w3m-what-is-a-wallet-view")],aq),a.s(["W3mWhatIsAWalletView",0,aq],667772);var ar=b,as=a.i(455587);a.i(729084),a.i(391641);let at=K.m`
  wui-flex {
    max-height: clamp(360px, 540px, 80vh);
    overflow: scroll;
    scrollbar-width: none;
    transition: opacity ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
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
`;var au=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let av=class extends ar.f{constructor(){super(),this.unsubscribe=[],this.checked=as.f.state.isLegalCheckboxChecked,this.unsubscribe.push(as.f.subscribeKey("isLegalCheckboxChecked",a=>{this.checked=a}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let{termsConditionsUrl:a,privacyPolicyUrl:b}=n.f.state,d=n.f.state.features?.legalCheckbox,e=!!(a||b)&&!!d,f=e&&!this.checked;return c.c`
      <w3m-legal-checkbox></w3m-legal-checkbox>
      <wui-flex
        flexDirection="column"
        .padding=${e?["0","3","3","3"]:"3"}
        gap="2"
        class=${(0,G.f)(f?"disabled":void 0)}
      >
        <w3m-wallet-login-list tabIdx=${(0,G.f)(f?-1:void 0)}></w3m-wallet-login-list>
      </wui-flex>
    `}};av.styles=at,au([(0,e.f)()],av.prototype,"checked",void 0),av=au([(0,q.f)("w3m-connect-wallets-view")],av),a.s(["W3mConnectWalletsView",0,av],744216);var aw=b,ax=a.i(401564),ay=b,az=a.i(459088);let aA=K.m`
  :host {
    display: block;
    width: 120px;
    height: 120px;
  }

  svg {
    width: 120px;
    height: 120px;
    fill: none;
    stroke: transparent;
    stroke-linecap: round;
  }

  use {
    stroke: ${a=>a.colors.accent100};
    stroke-width: 2px;
    stroke-dasharray: 54, 118;
    stroke-dashoffset: 172;
    animation: dash 1s linear infinite;
  }

  @keyframes dash {
    to {
      stroke-dashoffset: 0px;
    }
  }
`,aB=class extends ay.f{render(){return c.c`
      <svg viewBox="0 0 54 59">
        <path
          id="wui-loader-path"
          d="M17.22 5.295c3.877-2.277 5.737-3.363 7.72-3.726a11.44 11.44 0 0 1 4.12 0c1.983.363 3.844 1.45 7.72 3.726l6.065 3.562c3.876 2.276 5.731 3.372 7.032 4.938a11.896 11.896 0 0 1 2.06 3.63c.683 1.928.688 4.11.688 8.663v7.124c0 4.553-.005 6.735-.688 8.664a11.896 11.896 0 0 1-2.06 3.63c-1.3 1.565-3.156 2.66-7.032 4.937l-6.065 3.563c-3.877 2.276-5.737 3.362-7.72 3.725a11.46 11.46 0 0 1-4.12 0c-1.983-.363-3.844-1.449-7.72-3.726l-6.065-3.562c-3.876-2.276-5.731-3.372-7.032-4.938a11.885 11.885 0 0 1-2.06-3.63c-.682-1.928-.688-4.11-.688-8.663v-7.124c0-4.553.006-6.735.688-8.664a11.885 11.885 0 0 1 2.06-3.63c1.3-1.565 3.156-2.66 7.032-4.937l6.065-3.562Z"
        />
        <use xlink:href="#wui-loader-path"></use>
      </svg>
    `}};aB.styles=[az.e,aA],aB=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("wui-loading-hexagon")],aB),a.i(774339);let aC=ad.m`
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

  @keyframes pulse {
    0% {
      transform: scale(0.8);
      opacity: 0;
    }
    50% {
      transform: scale(1.05);
      opacity: 1;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }

  wui-flex:first-child:not(:only-child) {
    position: relative;
  }

  wui-loading-hexagon {
    position: absolute;
  }

  wui-icon-box {
    position: absolute;
    right: 4px;
    bottom: 0;
    opacity: 0;
    transform: scale(0.5);
    z-index: 1;
  }

  wui-button {
    display: none;
  }

  [data-error='true'] wui-icon-box {
    opacity: 1;
    transform: scale(1);
  }

  [data-error='true'] > wui-flex:first-child {
    animation: shake 250ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
  }

  [data-success='true'] wui-icon-box {
    opacity: 1;
    transform: scale(1);
    animation: pulse 400ms ease;
  }

  wui-button[data-retry='true'] {
    display: block;
    opacity: 1;
  }
`;var aD=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aE=class extends aw.f{constructor(){super(),this.network=o.f.state.data?.network,this.unsubscribe=[],this.showRetry=!1,this.error=!1,this.success=!1}disconnectedCallback(){this.unsubscribe.forEach(a=>a()),this.switchSuccessTimeout&&(clearTimeout(this.switchSuccessTimeout),this.switchSuccessTimeout=void 0)}firstUpdated(){this.onSwitchNetwork()}render(){if(!this.network)throw Error("w3m-network-switch-view: No network provided");this.onShowRetry();let a=this.getLabel(),b=this.getSubLabel();return c.c`
      <wui-flex
        data-error=${this.error}
        data-success=${this.success}
        flexDirection="column"
        alignItems="center"
        .padding=${["10","5","10","5"]}
        gap="7"
      >
        <wui-flex justifyContent="center" alignItems="center">
          <wui-network-image
            size="lg"
            imageSrc=${(0,G.f)(H.f.getNetworkImage(this.network))}
          ></wui-network-image>

          ${this.error||this.success?null:c.c`<wui-loading-hexagon></wui-loading-hexagon>`}
          ${this.success?c.c`<wui-icon-box color="success" icon="checkmark" size="sm"></wui-icon-box>`:c.c`<wui-icon-box color="error" icon="close" size="sm"></wui-icon-box>`}
        </wui-flex>

        <wui-flex flexDirection="column" alignItems="center" gap="2">
          <wui-text align="center" variant="h6-regular" color="primary">${a}</wui-text>
          <wui-text align="center" variant="md-regular" color="secondary">${b}</wui-text>
        </wui-flex>

        <wui-button
          data-retry=${this.showRetry}
          variant="accent-primary"
          size="md"
          .disabled=${!this.error}
          @click=${this.onSwitchNetwork.bind(this)}
        >
          <wui-icon color="inherit" slot="iconLeft" name="refresh"></wui-icon>
          Try again
        </wui-button>
      </wui-flex>
    `}getSubLabel(){let a=v.f.getConnectorId(h.f.state.activeChain);return v.f.getAuthConnector()&&a===ax.f.CONNECTOR_ID.AUTH||this.success?"":this.error?"Switch can be declined if chain is not supported by a wallet or previous request is still active":"Accept connection request in your wallet"}getLabel(){let a=v.f.getConnectorId(h.f.state.activeChain);return v.f.getAuthConnector()&&a===ax.f.CONNECTOR_ID.AUTH?`Switching to ${this.network?.name??"Unknown"} network...`:this.success?`Switched to ${this.network?.name??"Unknown"}`:this.error?"Switch declined":"Approve in wallet"}onShowRetry(){if(this.error&&!this.showRetry){this.showRetry=!0;let a=this.shadowRoot?.querySelector("wui-button");a?.animate([{opacity:0},{opacity:1}],{fill:"forwards",easing:"ease"})}}async onSwitchNetwork(){try{this.error=!1,this.success=!1,h.f.state.activeChain!==this.network?.chainNamespace&&h.f.setIsSwitchingNamespace(!0),this.network&&(await h.f.switchActiveNetwork(this.network,{throwOnFailure:!0}),await w.f.isAuthenticated()&&this.onSwitchSuccess())}catch(a){this.error=!0,h.f.setIsSwitchingNamespace(!1)}}async onSwitchSuccess(){this.success=!0,await new Promise(a=>{this.switchSuccessTimeout=setTimeout(a,1100)}),o.f.goBack()}};aE.styles=aC,aD([(0,e.f)()],aE.prototype,"showRetry",void 0),aD([(0,e.f)()],aE.prototype,"error",void 0),aD([(0,e.f)()],aE.prototype,"success",void 0),aE=aD([(0,q.f)("w3m-network-switch-view")],aE),a.s(["W3mNetworkSwitchView",0,aE],569962);var aF=b,aG=a.i(241845),aH=a.i(798852);a.i(6957);var aI=b;a.i(839009),a.i(496969);let aJ=K.m`
  :host {
    width: 100%;
  }

  button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: ${({spacing:a})=>a[3]};
    width: 100%;
    background-color: transparent;
    border-radius: ${({borderRadius:a})=>a[4]};
  }

  wui-text {
    text-transform: capitalize;
  }

  @media (hover: hover) {
    button:hover:enabled {
      background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    }
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;var aK=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aL=class extends aI.f{constructor(){super(...arguments),this.imageSrc=void 0,this.name="Ethereum",this.disabled=!1}render(){return c.c`
      <button ?disabled=${this.disabled} tabindex=${(0,G.f)(this.tabIdx)}>
        <wui-flex gap="2" alignItems="center">
          ${this.imageTemplate()}
          <wui-text variant="lg-regular" color="primary">${this.name}</wui-text>
        </wui-flex>
        <wui-icon name="chevronRight" size="lg" color="default"></wui-icon>
      </button>
    `}imageTemplate(){return this.imageSrc?c.c`<wui-image ?boxed=${!0} src=${this.imageSrc}></wui-image>`:c.c`<wui-image
      ?boxed=${!0}
      icon="networkPlaceholder"
      size="lg"
      iconColor="default"
    ></wui-image>`}};aL.styles=[az.e,az.j,aJ],aK([(0,d.f)()],aL.prototype,"imageSrc",void 0),aK([(0,d.f)()],aL.prototype,"name",void 0),aK([(0,d.f)()],aL.prototype,"tabIdx",void 0),aK([(0,d.f)({type:Boolean})],aL.prototype,"disabled",void 0),aL=aK([(0,q.f)("wui-list-network")],aL);let aM=ad.m`
  .container {
    max-height: 360px;
    overflow: auto;
  }

  .container::-webkit-scrollbar {
    display: none;
  }
`;var aN=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aO=class extends aF.f{constructor(){super(),this.unsubscribe=[],this.network=h.f.state.activeCaipNetwork,this.requestedCaipNetworks=h.f.getCaipNetworks(),this.search="",this.onDebouncedSearch=j.f.debounce(a=>{this.search=a},100),this.unsubscribe.push(aG.f.subscribeNetworkImages(()=>this.requestUpdate()),h.f.subscribeKey("activeCaipNetwork",a=>this.network=a),h.f.subscribe(()=>{this.requestedCaipNetworks=h.f.getAllRequestedCaipNetworks()}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`
      ${this.templateSearchInput()}
      <wui-flex
        class="container"
        .padding=${["0","3","3","3"]}
        flexDirection="column"
        gap="2"
      >
        ${this.networksTemplate()}
      </wui-flex>
    `}templateSearchInput(){return c.c`
      <wui-flex gap="2" .padding=${["0","3","3","3"]}>
        <wui-input-text
          @inputChange=${this.onInputChange.bind(this)}
          class="network-search-input"
          size="md"
          placeholder="Search network"
          icon="search"
        ></wui-input-text>
      </wui-flex>
    `}onInputChange(a){this.onDebouncedSearch(a.detail)}networksTemplate(){let a=h.f.getAllApprovedCaipNetworkIds(),b=j.f.sortRequestedNetworks(a,this.requestedCaipNetworks);return this.search?this.filteredNetworks=b?.filter(a=>a?.name?.toLowerCase().includes(this.search.toLowerCase())):this.filteredNetworks=b,this.filteredNetworks?.map(a=>c.c`
        <wui-list-network
          .selected=${this.network?.id===a.id}
          imageSrc=${(0,G.f)(H.f.getNetworkImage(a))}
          type="network"
          name=${a.name??a.id}
          @click=${()=>this.onSwitchNetwork(a)}
          .disabled=${h.f.isCaipNetworkDisabled(a)}
          data-testid=${`w3m-network-switch-${a.name??a.id}`}
        ></wui-list-network>
      `)}onSwitchNetwork(a){aH.f.onSwitchNetwork({network:a})}};aO.styles=aM,aN([(0,e.f)()],aO.prototype,"network",void 0),aN([(0,e.f)()],aO.prototype,"requestedCaipNetworks",void 0),aN([(0,e.f)()],aO.prototype,"filteredNetworks",void 0),aN([(0,e.f)()],aO.prototype,"search",void 0),aO=aN([(0,q.f)("w3m-networks-view")],aO),a.s(["W3mNetworksView",0,aO],505676);var aP=b;let aQ=K.m`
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

  wui-visual::after {
    content: '';
    display: block;
    width: 100%;
    height: 100%;
    position: absolute;
    inset: 0;
    border-radius: calc(
      ${({borderRadius:a})=>a["1"]} * 9 - ${({borderRadius:a})=>a["3"]}
    );
    box-shadow: inset 0 0 0 1px ${({tokens:a})=>a.core.glass010};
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

  .capitalize {
    text-transform: capitalize;
  }
`;var aR=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aS={eip155:"eth",solana:"solana",bip122:"bitcoin",polkadot:void 0},aT=class extends aP.f{constructor(){super(...arguments),this.unsubscribe=[],this.switchToChain=o.f.state.data?.switchToChain,this.caipNetwork=o.f.state.data?.network,this.activeChain=h.f.state.activeChain}firstUpdated(){this.unsubscribe.push(h.f.subscribeKey("activeChain",a=>this.activeChain=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let a=this.switchToChain?ax.f.CHAIN_NAME_MAP[this.switchToChain]:"supported";if(!this.switchToChain)return null;let b=ax.f.CHAIN_NAME_MAP[this.switchToChain];return c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        .padding=${["4","2","2","2"]}
        gap="4"
      >
        <wui-flex justifyContent="center" flexDirection="column" alignItems="center" gap="2">
          <wui-visual
            size="md"
            name=${(0,G.f)(aS[this.switchToChain])}
          ></wui-visual>
          <wui-flex gap="2" flexDirection="column" alignItems="center">
            <wui-text
              data-testid=${`w3m-switch-active-chain-to-${b}`}
              variant="lg-regular"
              color="primary"
              align="center"
              >Switch to <span class="capitalize">${b}</span></wui-text
            >
            <wui-text variant="md-regular" color="secondary" align="center">
              Connected wallet doesn't support connecting to ${a} chain. You
              need to connect with a different wallet.
            </wui-text>
          </wui-flex>
          <wui-button
            data-testid="w3m-switch-active-chain-button"
            size="md"
            @click=${this.switchActiveChain.bind(this)}
            >Switch</wui-button
          >
        </wui-flex>
      </wui-flex>
    `}async switchActiveChain(){this.switchToChain&&(h.f.setIsSwitchingNamespace(!0),v.f.setFilterByNamespace(this.switchToChain),this.caipNetwork?await h.f.switchActiveNetwork(this.caipNetwork):h.f.setActiveNamespace(this.switchToChain),o.f.reset("Connect"))}};aT.styles=aQ,aR([(0,d.f)()],aT.prototype,"activeChain",void 0),aT=aR([(0,q.f)("w3m-switch-active-chain-view")],aT),a.s(["W3mSwitchActiveChainView",0,aT],317016);var aU=b;let aV=[{images:["network","layers","system"],title:"The system’s nuts and bolts",text:"A network is what brings the blockchain to life, as this technical infrastructure allows apps to access the ledger and smart contract services."},{images:["noun","defiAlt","dao"],title:"Designed for different uses",text:"Each network is designed differently, and may therefore suit certain apps and experiences."}],aW=class extends aU.f{render(){return c.c`
      <wui-flex
        flexDirection="column"
        .padding=${["6","5","5","5"]}
        alignItems="center"
        gap="5"
      >
        <w3m-help-widget .data=${aV}></w3m-help-widget>
        <wui-button
          variant="accent-primary"
          size="md"
          @click=${()=>{j.f.openHref("https://ethereum.org/en/developers/docs/networks/","_blank")}}
        >
          Learn more
          <wui-icon color="inherit" slot="iconRight" name="externalLink"></wui-icon>
        </wui-button>
      </wui-flex>
    `}};aW=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("w3m-what-is-a-network-view")],aW),a.s(["W3mWhatIsANetworkView",0,aW],843476);var aX=b;a.i(79929);let aY=ad.m`
  :host > wui-flex {
    max-height: clamp(360px, 540px, 80vh);
    overflow: scroll;
    scrollbar-width: none;
  }

  :host > wui-flex::-webkit-scrollbar {
    display: none;
  }
`;var aZ=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let a$=class extends aX.f{constructor(){super(),this.swapUnsupportedChain=o.f.state.data?.swapUnsupportedChain,this.unsubscribe=[],this.disconnecting=!1,this.remoteFeatures=n.f.state.remoteFeatures,this.unsubscribe.push(aG.f.subscribeNetworkImages(()=>this.requestUpdate()),n.f.subscribeKey("remoteFeatures",a=>{this.remoteFeatures=a}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`
      <wui-flex class="container" flexDirection="column" gap="0">
        <wui-flex
          class="container"
          flexDirection="column"
          .padding=${["3","5","2","5"]}
          alignItems="center"
          gap="5"
        >
          ${this.descriptionTemplate()}
        </wui-flex>

        <wui-flex flexDirection="column" padding="3" gap="2"> ${this.networksTemplate()} </wui-flex>

        <wui-separator text="or"></wui-separator>
        <wui-flex flexDirection="column" padding="3" gap="2">
          <wui-list-item
            variant="icon"
            iconVariant="overlay"
            icon="signOut"
            ?chevron=${!1}
            .loading=${this.disconnecting}
            @click=${this.onDisconnect.bind(this)}
            data-testid="disconnect-button"
          >
            <wui-text variant="md-medium" color="secondary">Disconnect</wui-text>
          </wui-list-item>
        </wui-flex>
      </wui-flex>
    `}descriptionTemplate(){return this.swapUnsupportedChain?c.c`
        <wui-text variant="sm-regular" color="secondary" align="center">
          The swap feature doesn’t support your current network. Switch to an available option to
          continue.
        </wui-text>
      `:c.c`
      <wui-text variant="sm-regular" color="secondary" align="center">
        This app doesn’t support your current network. Switch to an available option to continue.
      </wui-text>
    `}networksTemplate(){let a=h.f.getAllRequestedCaipNetworks(),b=h.f.getAllApprovedCaipNetworkIds(),d=j.f.sortRequestedNetworks(b,a);return(this.swapUnsupportedChain?d.filter(a=>C.W.SWAP_SUPPORTED_NETWORKS.includes(a.caipNetworkId)):d).map(a=>c.c`
        <wui-list-network
          imageSrc=${(0,G.f)(H.f.getNetworkImage(a))}
          name=${a.name??"Unknown"}
          @click=${()=>this.onSwitchNetwork(a)}
        >
        </wui-list-network>
      `)}async onDisconnect(){try{this.disconnecting=!0;let a=h.f.state.activeChain,b=i.f.getConnections(a).length>0,c=a&&v.f.state.activeConnectorIds[a],d=this.remoteFeatures?.multiWallet;await i.f.disconnect(d?{id:c,namespace:a}:{}),b&&d&&(o.f.push("ProfileWallets"),p.f.showSuccess("Wallet deleted"))}catch{k.f.sendEvent({type:"track",event:"DISCONNECT_ERROR",properties:{message:"Failed to disconnect"}}),p.f.showError("Failed to disconnect")}finally{this.disconnecting=!1}}async onSwitchNetwork(a){let b=h.f.getActiveCaipAddress(),c=h.f.getAllApprovedCaipNetworkIds(),d=(h.f.getNetworkProp("supportsAllNetworks",a.chainNamespace),o.f.state.data);if(b)if(c?.includes(a.caipNetworkId))try{await h.f.switchActiveNetwork(a,{throwOnFailure:!0})}catch(a){p.f.showError("Failed to switch network")}else o.f.push("SwitchNetwork",{...d,network:a});else b||(h.f.setActiveCaipNetwork(a),o.f.push("Connect"))}};a$.styles=aY,aZ([(0,e.f)()],a$.prototype,"disconnecting",void 0),aZ([(0,e.f)()],a$.prototype,"remoteFeatures",void 0),a$=aZ([(0,q.f)("w3m-unsupported-chain-view")],a$),a.s(["W3mUnsupportedChainView",0,a$],516519);var a_=b,a0=b;a.i(912190);let a1=K.m`
  wui-flex {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: ${({spacing:a})=>a[2]};
    border-radius: ${({borderRadius:a})=>a[4]};
    padding: ${({spacing:a})=>a[3]};
  }

  /* -- Types --------------------------------------------------------- */
  wui-flex[data-type='info'] {
    color: ${({tokens:a})=>a.theme.textSecondary};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  wui-flex[data-type='success'] {
    color: ${({tokens:a})=>a.core.textSuccess};
    background-color: ${({tokens:a})=>a.core.backgroundSuccess};
  }

  wui-flex[data-type='error'] {
    color: ${({tokens:a})=>a.core.textError};
    background-color: ${({tokens:a})=>a.core.backgroundError};
  }

  wui-flex[data-type='warning'] {
    color: ${({tokens:a})=>a.core.textWarning};
    background-color: ${({tokens:a})=>a.core.backgroundWarning};
  }

  wui-flex[data-type='info'] wui-icon-box {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  wui-flex[data-type='success'] wui-icon-box {
    background-color: ${({tokens:a})=>a.core.backgroundSuccess};
  }

  wui-flex[data-type='error'] wui-icon-box {
    background-color: ${({tokens:a})=>a.core.backgroundError};
  }

  wui-flex[data-type='warning'] wui-icon-box {
    background-color: ${({tokens:a})=>a.core.backgroundWarning};
  }

  wui-text {
    flex: 1;
  }
`;var a2=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let a3=class extends a0.f{constructor(){super(...arguments),this.icon="externalLink",this.text="",this.type="info"}render(){return c.c`
      <wui-flex alignItems="center" data-type=${this.type}>
        <wui-icon-box size="sm" color="inherit" icon=${this.icon}></wui-icon-box>
        <wui-text variant="md-regular" color="inherit">${this.text}</wui-text>
      </wui-flex>
    `}};a3.styles=[az.e,az.j,a1],a2([(0,d.f)()],a3.prototype,"icon",void 0),a2([(0,d.f)()],a3.prototype,"text",void 0),a2([(0,d.f)()],a3.prototype,"type",void 0),a3=a2([(0,q.f)("wui-banner")],a3);let a4=ad.m`
  :host > wui-flex {
    max-height: clamp(360px, 540px, 80vh);
    overflow: scroll;
    scrollbar-width: none;
  }

  :host > wui-flex::-webkit-scrollbar {
    display: none;
  }
`,a5=class extends a_.f{constructor(){super(),this.unsubscribe=[]}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c` <wui-flex flexDirection="column" .padding=${["2","3","3","3"]} gap="2">
      <wui-banner
        icon="warningCircle"
        text="You can only receive assets on these networks"
      ></wui-banner>
      ${this.networkTemplate()}
    </wui-flex>`}networkTemplate(){let a=h.f.getAllRequestedCaipNetworks(),b=h.f.getAllApprovedCaipNetworkIds(),d=h.f.state.activeCaipNetwork,e=h.f.checkIfSmartAccountEnabled(),f=j.f.sortRequestedNetworks(b,a);if(e&&(0,ab.P)(d?.chainNamespace)===ac.P.ACCOUNT_TYPES.SMART_ACCOUNT){if(!d)return null;f=[d]}return f.filter(a=>a.chainNamespace===d?.chainNamespace).map(a=>c.c`
        <wui-list-network
          imageSrc=${(0,G.f)(H.f.getNetworkImage(a))}
          name=${a.name??"Unknown"}
          ?transparent=${!0}
        >
        </wui-list-network>
      `)}};a5.styles=a4,a5=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("w3m-wallet-compatible-networks-view")],a5),a.s(["W3mWalletCompatibleNetworksView",0,a5],427159);var a6=b,a7=b,a8=b;a.i(852634),a.i(864380);let a9=K.m`
  :host {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 56px;
    height: 56px;
    box-shadow: 0 0 0 8px ${({tokens:a})=>a.theme.borderPrimary};
    border-radius: ${({borderRadius:a})=>a[4]};
    overflow: hidden;
  }

  :host([data-border-radius-full='true']) {
    border-radius: 50px;
  }

  wui-icon {
    font-size: 48px;
  }
`;var ba=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let bb=class extends a8.f{render(){return this.dataset.borderRadiusFull=this.borderRadiusFull?"true":"false",c.c`${this.templateVisual()}`}templateVisual(){return this.imageSrc?c.c`<wui-image src=${this.imageSrc} alt=${this.alt??""}></wui-image>`:c.c`<wui-icon
      data-parent-size="md"
      size="inherit"
      color="inherit"
      name="wallet"
    ></wui-icon>`}};bb.styles=[az.e,a9],ba([(0,d.f)()],bb.prototype,"imageSrc",void 0),ba([(0,d.f)()],bb.prototype,"alt",void 0),ba([(0,d.f)({type:Boolean})],bb.prototype,"borderRadiusFull",void 0),bb=ba([(0,q.f)("wui-visual-thumbnail")],bb);let bc=K.m`
  :host {
    display: flex;
    justify-content: center;
    gap: ${({spacing:a})=>a["4"]};
  }

  wui-visual-thumbnail:nth-child(1) {
    z-index: 1;
  }
`,bd=class extends a7.f{constructor(){super(...arguments),this.dappImageUrl=n.f.state.metadata?.icons,this.walletImageUrl=h.f.getAccountData()?.connectedWalletInfo?.icon}firstUpdated(){let a=this.shadowRoot?.querySelectorAll("wui-visual-thumbnail");a?.[0]&&this.createAnimation(a[0],"translate(18px)"),a?.[1]&&this.createAnimation(a[1],"translate(-18px)")}render(){return c.c`
      <wui-visual-thumbnail
        ?borderRadiusFull=${!0}
        .imageSrc=${this.dappImageUrl?.[0]}
      ></wui-visual-thumbnail>
      <wui-visual-thumbnail .imageSrc=${this.walletImageUrl}></wui-visual-thumbnail>
    `}createAnimation(a,b){a.animate([{transform:"translateX(0px)"},{transform:b}],{duration:1600,easing:"cubic-bezier(0.56, 0, 0.48, 1)",direction:"alternate",iterations:1/0})}};bd.styles=bc,bd=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,q.f)("w3m-siwx-sign-message-thumbnails")],bd);var be=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let bf=class extends a6.f{constructor(){super(...arguments),this.dappName=n.f.state.metadata?.name,this.isCancelling=!1,this.isSigning=!1}render(){return c.c`
      <wui-flex justifyContent="center" .padding=${["8","0","6","0"]}>
        <w3m-siwx-sign-message-thumbnails></w3m-siwx-sign-message-thumbnails>
      </wui-flex>
      <wui-flex .padding=${["0","20","5","20"]} gap="3" justifyContent="space-between">
        <wui-text variant="lg-medium" align="center" color="primary"
          >${this.dappName??"Dapp"} needs to connect to your wallet</wui-text
        >
      </wui-flex>
      <wui-flex .padding=${["0","10","4","10"]} gap="3" justifyContent="space-between">
        <wui-text variant="md-regular" align="center" color="secondary"
          >Sign this message to prove you own this wallet and proceed. Canceling will disconnect
          you.</wui-text
        >
      </wui-flex>
      <wui-flex .padding=${["4","5","5","5"]} gap="3" justifyContent="space-between">
        <wui-button
          size="lg"
          borderRadius="xs"
          fullWidth
          variant="neutral-secondary"
          ?loading=${this.isCancelling}
          @click=${this.onCancel.bind(this)}
          data-testid="w3m-connecting-siwe-cancel"
        >
          ${this.isCancelling?"Cancelling...":"Cancel"}
        </wui-button>
        <wui-button
          size="lg"
          borderRadius="xs"
          fullWidth
          variant="neutral-primary"
          @click=${this.onSign.bind(this)}
          ?loading=${this.isSigning}
          data-testid="w3m-connecting-siwe-sign"
        >
          ${this.isSigning?"Signing...":"Sign"}
        </wui-button>
      </wui-flex>
    `}async onSign(){this.isSigning=!0;try{await w.f.requestSignMessage()}catch(a){if(a instanceof Error&&a.message.includes("OTP is required")){p.f.showError({message:"Something went wrong. We need to verify your account again."}),o.f.replace("DataCapture");return}throw a}finally{this.isSigning=!1}}async onCancel(){this.isCancelling=!0,await w.f.cancelSignMessage().finally(()=>this.isCancelling=!1)}};be([(0,e.f)()],bf.prototype,"isCancelling",void 0),be([(0,e.f)()],bf.prototype,"isSigning",void 0),bf=be([(0,q.f)("w3m-siwx-sign-message-view")],bf),a.s(["W3mSIWXSignMessageView",0,bf],149566),a.s([],910842)},237287,972801,885873,619295,269311,359072,979890,674950,107337,210149,903134,212605,391641,28218,121121,181557,217283,904356,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119),e=a.i(56350);a.i(234051);var f=a.i(829389),g=a.i(241845),h=a.i(436220),i=a.i(960398),j=a.i(227302),k=a.i(803468),l=a.i(82283);a.i(404041);var m=a.i(645975),n=b;a.i(852634),a.i(864380),a.i(383227),a.i(839009),a.i(73944);var o=a.i(459088),p=a.i(112699);a.i(221803);var q=a.i(162611);let r=q.m`
  :host {
    display: block;
  }

  button {
    border-radius: ${({borderRadius:a})=>a["20"]};
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    display: flex;
    gap: ${({spacing:a})=>a[1]};
    padding: ${({spacing:a})=>a[1]};
    color: ${({tokens:a})=>a.theme.textSecondary};
    border-radius: ${({borderRadius:a})=>a[16]};
    height: 32px;
    transition: box-shadow ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: box-shadow;
  }

  button wui-flex.avatar-container {
    width: 28px;
    height: 24px;
    position: relative;

    wui-flex.network-image-container {
      position: absolute;
      bottom: 0px;
      right: 0px;
      width: 12px;
      height: 12px;
    }

    wui-flex.network-image-container wui-icon {
      background: ${({tokens:a})=>a.theme.foregroundPrimary};
    }

    wui-avatar {
      width: 24px;
      min-width: 24px;
      height: 24px;
    }

    wui-icon {
      width: 12px;
      height: 12px;
    }
  }

  wui-image,
  wui-icon {
    border-radius: ${({borderRadius:a})=>a[16]};
  }

  wui-text {
    white-space: nowrap;
  }

  button wui-flex.balance-container {
    height: 100%;
    border-radius: ${({borderRadius:a})=>a[16]};
    padding-left: ${({spacing:a})=>a[1]};
    padding-right: ${({spacing:a})=>a[1]};
    background: ${({tokens:a})=>a.theme.foregroundSecondary};
    color: ${({tokens:a})=>a.theme.textPrimary};
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color;
  }

  /* -- Hover & Active states ----------------------------------------------------------- */
  button:hover:enabled,
  button:focus-visible:enabled,
  button:active:enabled {
    box-shadow: 0px 0px 8px 0px rgba(0, 0, 0, 0.2);

    wui-flex.balance-container {
      background: ${({tokens:a})=>a.theme.foregroundTertiary};
    }
  }

  /* -- Disabled states --------------------------------------------------- */
  button:disabled wui-text,
  button:disabled wui-flex.avatar-container {
    opacity: 0.3;
  }
`;var s=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let t=class extends n.f{constructor(){super(...arguments),this.networkSrc=void 0,this.avatarSrc=void 0,this.balance=void 0,this.isUnsupportedChain=void 0,this.disabled=!1,this.loading=!1,this.address="",this.profileName="",this.charsStart=4,this.charsEnd=6}render(){return c.c`
      <button
        ?disabled=${this.disabled}
        class=${(0,f.f)(this.balance?void 0:"local-no-balance")}
        data-error=${(0,f.f)(this.isUnsupportedChain)}
      >
        ${this.imageTemplate()} ${this.addressTemplate()} ${this.balanceTemplate()}
      </button>
    `}imageTemplate(){let a=this.networkSrc?c.c`<wui-image src=${this.networkSrc}></wui-image>`:c.c` <wui-icon size="inherit" color="inherit" name="networkPlaceholder"></wui-icon> `;return c.c`<wui-flex class="avatar-container">
      <wui-avatar
        .imageSrc=${this.avatarSrc}
        alt=${this.address}
        address=${this.address}
      ></wui-avatar>

      <wui-flex class="network-image-container">${a}</wui-flex>
    </wui-flex>`}addressTemplate(){return c.c`<wui-text variant="md-regular" color="inherit">
      ${this.address?p.f.getTruncateString({string:this.profileName||this.address,charsStart:this.profileName?18:this.charsStart,charsEnd:this.profileName?0:this.charsEnd,truncate:this.profileName?"end":"middle"}):null}
    </wui-text>`}balanceTemplate(){if(this.balance){let a=this.loading?c.c`<wui-loading-spinner size="md" color="inherit"></wui-loading-spinner>`:c.c`<wui-text variant="md-regular" color="inherit"> ${this.balance}</wui-text>`;return c.c`<wui-flex alignItems="center" justifyContent="center" class="balance-container"
        >${a}</wui-flex
      >`}return null}};t.styles=[o.e,o.j,r],s([(0,d.f)()],t.prototype,"networkSrc",void 0),s([(0,d.f)()],t.prototype,"avatarSrc",void 0),s([(0,d.f)()],t.prototype,"balance",void 0),s([(0,d.f)({type:Boolean})],t.prototype,"isUnsupportedChain",void 0),s([(0,d.f)({type:Boolean})],t.prototype,"disabled",void 0),s([(0,d.f)({type:Boolean})],t.prototype,"loading",void 0),s([(0,d.f)()],t.prototype,"address",void 0),s([(0,d.f)()],t.prototype,"profileName",void 0),s([(0,d.f)()],t.prototype,"charsStart",void 0),s([(0,d.f)()],t.prototype,"charsEnd",void 0),t=s([(0,m.f)("wui-account-button")],t);var u=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};class v extends b.f{constructor(){super(...arguments),this.unsubscribe=[],this.disabled=!1,this.balance="show",this.charsStart=4,this.charsEnd=6,this.namespace=void 0,this.isSupported=!!l.f.state.allowUnsupportedChain||!i.f.state.activeChain||i.f.checkIfSupportedNetwork(i.f.state.activeChain)}connectedCallback(){super.connectedCallback(),this.setAccountData(i.f.getAccountData(this.namespace)),this.setNetworkData(i.f.getNetworkData(this.namespace))}firstUpdated(){let a=this.namespace;a?this.unsubscribe.push(i.f.subscribeChainProp("accountState",a=>{this.setAccountData(a)},a),i.f.subscribeChainProp("networkState",b=>{this.setNetworkData(b),this.isSupported=i.f.checkIfSupportedNetwork(a,b?.caipNetwork?.caipNetworkId)},a)):this.unsubscribe.push(g.f.subscribeNetworkImages(()=>{this.networkImage=h.f.getNetworkImage(this.network)}),i.f.subscribeKey("activeCaipAddress",a=>{this.caipAddress=a}),i.f.subscribeChainProp("accountState",a=>{this.setAccountData(a)}),i.f.subscribeKey("activeCaipNetwork",a=>{this.network=a,this.networkImage=h.f.getNetworkImage(a),this.isSupported=!a?.chainNamespace||i.f.checkIfSupportedNetwork(a?.chainNamespace),this.fetchNetworkImage(a)}))}updated(){this.fetchNetworkImage(this.network)}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){if(!i.f.state.activeChain)return null;let a="show"===this.balance,b="string"!=typeof this.balanceVal,{formattedText:d}=j.f.parseBalance(this.balanceVal,this.balanceSymbol);return c.c`
      <wui-account-button
        .disabled=${!!this.disabled}
        .isUnsupportedChain=${!l.f.state.allowUnsupportedChain&&!this.isSupported}
        address=${(0,f.f)(j.f.getPlainAddress(this.caipAddress))}
        profileName=${(0,f.f)(this.profileName)}
        networkSrc=${(0,f.f)(this.networkImage)}
        avatarSrc=${(0,f.f)(this.profileImage)}
        balance=${a?d:""}
        @click=${this.onClick.bind(this)}
        data-testid=${`account-button${this.namespace?`-${this.namespace}`:""}`}
        .charsStart=${this.charsStart}
        .charsEnd=${this.charsEnd}
        ?loading=${b}
      >
      </wui-account-button>
    `}onClick(){this.isSupported||l.f.state.allowUnsupportedChain?k.f.open({namespace:this.namespace}):k.f.open({view:"UnsupportedChain"})}async fetchNetworkImage(a){a?.assets?.imageId&&(this.networkImage=await h.f.fetchNetworkImage(a?.assets?.imageId))}setAccountData(a){a&&(this.caipAddress=a.caipAddress,this.balanceVal=a.balance,this.balanceSymbol=a.balanceSymbol,this.profileName=a.profileName,this.profileImage=a.profileImage)}setNetworkData(a){a&&(this.network=a.caipNetwork,this.networkImage=h.f.getNetworkImage(a.caipNetwork))}}u([(0,d.f)({type:Boolean})],v.prototype,"disabled",void 0),u([(0,d.f)()],v.prototype,"balance",void 0),u([(0,d.f)()],v.prototype,"charsStart",void 0),u([(0,d.f)()],v.prototype,"charsEnd",void 0),u([(0,d.f)()],v.prototype,"namespace",void 0),u([(0,e.f)()],v.prototype,"caipAddress",void 0),u([(0,e.f)()],v.prototype,"balanceVal",void 0),u([(0,e.f)()],v.prototype,"balanceSymbol",void 0),u([(0,e.f)()],v.prototype,"profileName",void 0),u([(0,e.f)()],v.prototype,"profileImage",void 0),u([(0,e.f)()],v.prototype,"network",void 0),u([(0,e.f)()],v.prototype,"networkImage",void 0),u([(0,e.f)()],v.prototype,"isSupported",void 0);let w=class extends v{};w=u([(0,m.f)("w3m-account-button")],w);let x=class extends v{};x=u([(0,m.f)("appkit-account-button")],x),a.s(["AppKitAccountButton",0,x,"W3mAccountButton",0,w],237287);var y=b,z=a.i(315193);let A=z.m`
  :host {
    display: block;
    width: max-content;
  }
`;var B=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};class C extends y.f{constructor(){super(...arguments),this.unsubscribe=[],this.disabled=!1,this.balance=void 0,this.size=void 0,this.label=void 0,this.loadingLabel=void 0,this.charsStart=4,this.charsEnd=6,this.namespace=void 0}firstUpdated(){this.caipAddress=this.namespace?i.f.getAccountData(this.namespace)?.caipAddress:i.f.state.activeCaipAddress,this.namespace?this.unsubscribe.push(i.f.subscribeChainProp("accountState",a=>{this.caipAddress=a?.caipAddress},this.namespace)):this.unsubscribe.push(i.f.subscribeKey("activeCaipAddress",a=>this.caipAddress=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return this.caipAddress?c.c`
          <appkit-account-button
            .disabled=${!!this.disabled}
            balance=${(0,f.f)(this.balance)}
            .charsStart=${(0,f.f)(this.charsStart)}
            .charsEnd=${(0,f.f)(this.charsEnd)}
            namespace=${(0,f.f)(this.namespace)}
          >
          </appkit-account-button>
        `:c.c`
          <appkit-connect-button
            size=${(0,f.f)(this.size)}
            label=${(0,f.f)(this.label)}
            loadingLabel=${(0,f.f)(this.loadingLabel)}
            namespace=${(0,f.f)(this.namespace)}
          ></appkit-connect-button>
        `}}C.styles=A,B([(0,d.f)({type:Boolean})],C.prototype,"disabled",void 0),B([(0,d.f)()],C.prototype,"balance",void 0),B([(0,d.f)()],C.prototype,"size",void 0),B([(0,d.f)()],C.prototype,"label",void 0),B([(0,d.f)()],C.prototype,"loadingLabel",void 0),B([(0,d.f)()],C.prototype,"charsStart",void 0),B([(0,d.f)()],C.prototype,"charsEnd",void 0),B([(0,d.f)()],C.prototype,"namespace",void 0),B([(0,e.f)()],C.prototype,"caipAddress",void 0);let D=class extends C{};D=B([(0,m.f)("w3m-button")],D);let E=class extends C{};E=B([(0,m.f)("appkit-button")],E),a.s(["AppKitButton",0,E,"W3mButton",0,D],972801);var F=b,G=b;let H=q.m`
  :host {
    position: relative;
    display: block;
  }

  button {
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  button[data-size='sm'] {
    padding: ${({spacing:a})=>a[2]};
  }

  button[data-size='md'] {
    padding: ${({spacing:a})=>a[3]};
  }

  button[data-size='lg'] {
    padding: ${({spacing:a})=>a[4]};
  }

  button[data-variant='primary'] {
    background: ${({tokens:a})=>a.core.backgroundAccentPrimary};
  }

  button[data-variant='secondary'] {
    background: ${({tokens:a})=>a.core.foregroundAccent010};
  }

  button:hover:enabled {
    border-radius: ${({borderRadius:a})=>a[3]};
  }

  button:disabled {
    cursor: not-allowed;
  }

  button[data-loading='true'] {
    cursor: not-allowed;
  }

  button[data-loading='true'][data-size='sm'] {
    border-radius: ${({borderRadius:a})=>a[32]};
    padding: ${({spacing:a})=>a[2]} ${({spacing:a})=>a[3]};
  }

  button[data-loading='true'][data-size='md'] {
    border-radius: ${({borderRadius:a})=>a[20]};
    padding: ${({spacing:a})=>a[3]} ${({spacing:a})=>a[4]};
  }

  button[data-loading='true'][data-size='lg'] {
    border-radius: ${({borderRadius:a})=>a[16]};
    padding: ${({spacing:a})=>a[4]} ${({spacing:a})=>a[5]};
  }
`;var I=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let J=class extends G.f{constructor(){super(...arguments),this.size="md",this.variant="primary",this.loading=!1,this.text="Connect Wallet"}render(){return c.c`
      <button
        data-loading=${this.loading}
        data-variant=${this.variant}
        data-size=${this.size}
        ?disabled=${this.loading}
      >
        ${this.contentTemplate()}
      </button>
    `}contentTemplate(){let a={primary:"invert",secondary:"accent-primary"};return this.loading?c.c`<wui-loading-spinner
      color=${a[this.variant]}
      size=${this.size}
    ></wui-loading-spinner>`:c.c` <wui-text variant=${({lg:"lg-regular",md:"md-regular",sm:"sm-regular"})[this.size]} color=${a[this.variant]}>
        ${this.text}
      </wui-text>`}};J.styles=[o.e,o.j,H],I([(0,d.f)()],J.prototype,"size",void 0),I([(0,d.f)()],J.prototype,"variant",void 0),I([(0,d.f)({type:Boolean})],J.prototype,"loading",void 0),I([(0,d.f)()],J.prototype,"text",void 0),J=I([(0,m.f)("wui-connect-button")],J);var K=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};class L extends F.f{constructor(){super(),this.unsubscribe=[],this.size="md",this.label="Connect Wallet",this.loadingLabel="Connecting...",this.open=k.f.state.open,this.loading=this.namespace?k.f.state.loadingNamespaceMap.get(this.namespace):k.f.state.loading,this.unsubscribe.push(k.f.subscribe(a=>{this.open=a.open,this.loading=this.namespace?a.loadingNamespaceMap.get(this.namespace):a.loading}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`
      <wui-connect-button
        size=${(0,f.f)(this.size)}
        .loading=${this.loading}
        @click=${this.onClick.bind(this)}
        data-testid=${`connect-button${this.namespace?`-${this.namespace}`:""}`}
      >
        ${this.loading?this.loadingLabel:this.label}
      </wui-connect-button>
    `}onClick(){this.open?k.f.close():this.loading||k.f.open({view:"Connect",namespace:this.namespace})}}K([(0,d.f)()],L.prototype,"size",void 0),K([(0,d.f)()],L.prototype,"label",void 0),K([(0,d.f)()],L.prototype,"loadingLabel",void 0),K([(0,d.f)()],L.prototype,"namespace",void 0),K([(0,e.f)()],L.prototype,"open",void 0),K([(0,e.f)()],L.prototype,"loading",void 0);let M=class extends L{};M=K([(0,m.f)("w3m-connect-button")],M);let N=class extends L{};N=K([(0,m.f)("appkit-connect-button")],N),a.s(["AppKitConnectButton",0,N,"W3mConnectButton",0,M],885873);var O=b,P=a.i(653157),Q=b;a.i(912190);let R=q.m`
  :host {
    display: block;
  }

  button {
    border-radius: ${({borderRadius:a})=>a[32]};
    display: flex;
    gap: ${({spacing:a})=>a[1]};
    padding: ${({spacing:a})=>a[1]} ${({spacing:a})=>a[2]}
      ${({spacing:a})=>a[1]} ${({spacing:a})=>a[1]};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (hover: hover) {
    button:hover:enabled {
      background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    }
  }

  button[data-size='sm'] > wui-icon-box,
  button[data-size='sm'] > wui-image {
    width: 16px;
    height: 16px;
  }

  button[data-size='md'] > wui-icon-box,
  button[data-size='md'] > wui-image {
    width: 20px;
    height: 20px;
  }

  button[data-size='lg'] > wui-icon-box,
  button[data-size='lg'] > wui-image {
    width: 24px;
    height: 24px;
  }

  wui-image,
  wui-icon-box {
    border-radius: ${({borderRadius:a})=>a[32]};
  }
`;var S=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let T=class extends Q.f{constructor(){super(...arguments),this.imageSrc=void 0,this.isUnsupportedChain=void 0,this.disabled=!1,this.size="lg"}render(){return c.c`
      <button data-size=${this.size} data-testid="wui-network-button" ?disabled=${this.disabled}>
        ${this.visualTemplate()}
        <wui-text variant=${({sm:"sm-regular",md:"md-regular",lg:"lg-regular"})[this.size]} color="primary">
          <slot></slot>
        </wui-text>
      </button>
    `}visualTemplate(){return this.isUnsupportedChain?c.c` <wui-icon-box color="error" icon="warningCircle"></wui-icon-box> `:this.imageSrc?c.c`<wui-image src=${this.imageSrc}></wui-image>`:c.c` <wui-icon size="xl" color="default" name="networkPlaceholder"></wui-icon> `}};T.styles=[o.e,o.j,R],S([(0,d.f)()],T.prototype,"imageSrc",void 0),S([(0,d.f)({type:Boolean})],T.prototype,"isUnsupportedChain",void 0),S([(0,d.f)({type:Boolean})],T.prototype,"disabled",void 0),S([(0,d.f)()],T.prototype,"size",void 0),T=S([(0,m.f)("wui-network-button")],T);let U=z.m`
  :host {
    display: block;
    width: max-content;
  }
`;var V=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};class W extends O.f{constructor(){super(),this.unsubscribe=[],this.disabled=!1,this.network=i.f.state.activeCaipNetwork,this.networkImage=h.f.getNetworkImage(this.network),this.caipAddress=i.f.state.activeCaipAddress,this.loading=k.f.state.loading,this.isSupported=!!l.f.state.allowUnsupportedChain||!i.f.state.activeChain||i.f.checkIfSupportedNetwork(i.f.state.activeChain),this.unsubscribe.push(g.f.subscribeNetworkImages(()=>{this.networkImage=h.f.getNetworkImage(this.network)}),i.f.subscribeKey("activeCaipAddress",a=>{this.caipAddress=a}),i.f.subscribeKey("activeCaipNetwork",a=>{this.network=a,this.networkImage=h.f.getNetworkImage(a),this.isSupported=!a?.chainNamespace||i.f.checkIfSupportedNetwork(a.chainNamespace),h.f.fetchNetworkImage(a?.assets?.imageId)}),k.f.subscribeKey("loading",a=>this.loading=a))}firstUpdated(){h.f.fetchNetworkImage(this.network?.assets?.imageId)}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let a=!this.network||i.f.checkIfSupportedNetwork(this.network.chainNamespace);return c.c`
      <wui-network-button
        .disabled=${!!(this.disabled||this.loading)}
        .isUnsupportedChain=${!l.f.state.allowUnsupportedChain&&!a}
        imageSrc=${(0,f.f)(this.networkImage)}
        @click=${this.onClick.bind(this)}
        data-testid="w3m-network-button"
      >
        ${this.getLabel()}
        <slot></slot>
      </wui-network-button>
    `}getLabel(){return this.network?this.isSupported||l.f.state.allowUnsupportedChain?this.network.name:"Switch Network":this.label?this.label:this.caipAddress?"Unknown Network":"Select Network"}onClick(){this.loading||(P.f.sendEvent({type:"track",event:"CLICK_NETWORKS"}),k.f.open({view:"Networks"}))}}W.styles=U,V([(0,d.f)({type:Boolean})],W.prototype,"disabled",void 0),V([(0,d.f)({type:String})],W.prototype,"label",void 0),V([(0,e.f)()],W.prototype,"network",void 0),V([(0,e.f)()],W.prototype,"networkImage",void 0),V([(0,e.f)()],W.prototype,"caipAddress",void 0),V([(0,e.f)()],W.prototype,"loading",void 0),V([(0,e.f)()],W.prototype,"isSupported",void 0);let X=class extends W{};X=V([(0,m.f)("w3m-network-button")],X);let Y=class extends W{};Y=V([(0,m.f)("appkit-network-button")],Y),a.s(["AppKitNetworkButton",0,Y,"W3mNetworkButton",0,X],619295);var Z=b,$=a.i(401564),_=a.i(971080),aa=a.i(149454),ab=a.i(360334),ac=a.i(221728),ad=a.i(811424);a.i(62238),a.i(907170),a.i(143053);var ae=b;a.i(624947);let af=q.m`
  :host {
    display: block;
  }

  button {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({spacing:a})=>a[4]};
    padding: ${({spacing:a})=>a[3]};
    border-radius: ${({borderRadius:a})=>a[4]};
    background-color: ${({tokens:a})=>a.core.foregroundAccent010};
  }

  wui-flex > wui-icon {
    padding: ${({spacing:a})=>a[2]};
    color: ${({tokens:a})=>a.theme.textInvert};
    background-color: ${({tokens:a})=>a.core.backgroundAccentPrimary};
    border-radius: ${({borderRadius:a})=>a[2]};
    align-items: center;
  }

  @media (hover: hover) {
    button:hover:enabled {
      background-color: ${({tokens:a})=>a.core.foregroundAccent020};
    }
  }
`;var ag=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let ah=class extends ae.f{constructor(){super(...arguments),this.label="",this.description="",this.icon="wallet"}render(){return c.c`
      <button>
        <wui-flex gap="2" alignItems="center">
          <wui-icon weight="fill" size="lg" name=${this.icon} color="inherit"></wui-icon>
          <wui-flex flexDirection="column" gap="1">
            <wui-text variant="md-medium" color="primary">${this.label}</wui-text>
            <wui-text variant="md-regular" color="tertiary">${this.description}</wui-text>
          </wui-flex>
        </wui-flex>
        <wui-icon size="lg" color="accent-primary" name="chevronRight"></wui-icon>
      </button>
    `}};ah.styles=[o.e,o.j,af],ag([(0,d.f)()],ah.prototype,"label",void 0),ag([(0,d.f)()],ah.prototype,"description",void 0),ag([(0,d.f)()],ah.prototype,"icon",void 0),ah=ag([(0,m.f)("wui-notice-card")],ah),a.i(249536);var ai=b,aj=a.i(758331),ak=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let al=class extends ai.f{constructor(){super(),this.unsubscribe=[],this.socialProvider=aj.f.getConnectedSocialProvider(),this.socialUsername=aj.f.getConnectedSocialUsername(),this.namespace=i.f.state.activeChain,this.unsubscribe.push(i.f.subscribeKey("activeChain",a=>{this.namespace=a}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let a=aa.f.getConnectorId(this.namespace),b=aa.f.getAuthConnector();if(!b||a!==$.f.CONNECTOR_ID.AUTH)return this.style.cssText="display: none",null;let d=b.provider.getEmail()??"";return d||this.socialUsername?c.c`
      <wui-list-item
        ?rounded=${!0}
        icon=${this.socialProvider??"mail"}
        data-testid="w3m-account-email-update"
        ?chevron=${!this.socialProvider}
        @click=${()=>{this.onGoToUpdateEmail(d,this.socialProvider)}}
      >
        <wui-text variant="lg-regular" color="primary">${this.getAuthName(d)}</wui-text>
      </wui-list-item>
    `:(this.style.cssText="display: none",null)}onGoToUpdateEmail(a,b){b||ac.f.push("UpdateEmailWallet",{email:a,redirectView:"Account"})}getAuthName(a){return this.socialUsername?"discord"===this.socialProvider&&this.socialUsername.endsWith("0")?this.socialUsername.slice(0,-1):this.socialUsername:a.length>30?`${a.slice(0,-3)}...`:a}};ak([(0,e.f)()],al.prototype,"namespace",void 0),al=ak([(0,m.f)("w3m-account-auth-button")],al);var am=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let an=class extends Z.f{constructor(){super(),this.usubscribe=[],this.networkImages=g.f.state.networkImages,this.address=i.f.getAccountData()?.address,this.profileImage=i.f.getAccountData()?.profileImage,this.profileName=i.f.getAccountData()?.profileName,this.network=i.f.state.activeCaipNetwork,this.disconnecting=!1,this.remoteFeatures=l.f.state.remoteFeatures,this.usubscribe.push(i.f.subscribeChainProp("accountState",a=>{a&&(this.address=a.address,this.profileImage=a.profileImage,this.profileName=a.profileName)}),i.f.subscribeKey("activeCaipNetwork",a=>{a?.id&&(this.network=a)}),l.f.subscribeKey("remoteFeatures",a=>{this.remoteFeatures=a}))}disconnectedCallback(){this.usubscribe.forEach(a=>a())}render(){if(!this.address)throw Error("w3m-account-settings-view: No account provided");let a=this.networkImages[this.network?.assets?.imageId??""];return c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        gap="4"
        .padding=${["0","5","3","5"]}
      >
        <wui-avatar
          alt=${this.address}
          address=${this.address}
          imageSrc=${(0,f.f)(this.profileImage)}
          size="lg"
        ></wui-avatar>
        <wui-flex flexDirection="column" alignItems="center">
          <wui-flex gap="1" alignItems="center" justifyContent="center">
            <wui-text variant="h5-medium" color="primary" data-testid="account-settings-address">
              ${p.f.getTruncateString({string:this.address,charsStart:4,charsEnd:6,truncate:"middle"})}
            </wui-text>
            <wui-icon-link
              size="md"
              icon="copy"
              iconColor="default"
              @click=${this.onCopyAddress}
            ></wui-icon-link>
          </wui-flex>
        </wui-flex>
      </wui-flex>
      <wui-flex flexDirection="column" gap="4">
        <wui-flex flexDirection="column" gap="2" .padding=${["6","4","3","4"]}>
          ${this.authCardTemplate()}
          <w3m-account-auth-button></w3m-account-auth-button>
          <wui-list-item
            imageSrc=${(0,f.f)(a)}
            ?chevron=${this.isAllowedNetworkSwitch()}
            ?fullSize=${!0}
            ?rounded=${!0}
            @click=${this.onNetworks.bind(this)}
            data-testid="account-switch-network-button"
          >
            <wui-text variant="lg-regular" color="primary">
              ${this.network?.name??"Unknown"}
            </wui-text>
          </wui-list-item>
          ${this.smartAccountSettingsTemplate()} ${this.chooseNameButtonTemplate()}
          <wui-list-item
            ?rounded=${!0}
            icon="power"
            iconColor="error"
            ?chevron=${!1}
            .loading=${this.disconnecting}
            @click=${this.onDisconnect.bind(this)}
            data-testid="disconnect-button"
          >
            <wui-text variant="lg-regular" color="primary">Disconnect</wui-text>
          </wui-list-item>
        </wui-flex>
      </wui-flex>
    `}chooseNameButtonTemplate(){let a=this.network?.chainNamespace,b=aa.f.getConnectorId(a),d=aa.f.getAuthConnector();return i.f.checkIfNamesSupported()&&d&&b===$.f.CONNECTOR_ID.AUTH&&!this.profileName?c.c`
      <wui-list-item
        icon="id"
        ?rounded=${!0}
        ?chevron=${!0}
        @click=${this.onChooseName.bind(this)}
        data-testid="account-choose-name-button"
      >
        <wui-text variant="lg-regular" color="primary">Choose account name </wui-text>
      </wui-list-item>
    `:null}authCardTemplate(){let a=aa.f.getConnectorId(this.network?.chainNamespace),b=aa.f.getAuthConnector(),{origin:d}=location;return!b||a!==$.f.CONNECTOR_ID.AUTH||d.includes(ab.W.SECURE_SITE)?null:c.c`
      <wui-notice-card
        @click=${this.onGoToUpgradeView.bind(this)}
        label="Upgrade your wallet"
        description="Transition to a self-custodial wallet"
        icon="wallet"
        data-testid="w3m-wallet-upgrade-card"
      ></wui-notice-card>
    `}isAllowedNetworkSwitch(){let a=i.f.getAllRequestedCaipNetworks(),b=!!a&&a.length>1,c=a?.find(({id:a})=>a===this.network?.id);return b||!c}onCopyAddress(){try{this.address&&(j.f.copyToClopboard(this.address),ad.f.showSuccess("Address copied"))}catch{ad.f.showError("Failed to copy")}}smartAccountSettingsTemplate(){let a=this.network?.chainNamespace,b=i.f.checkIfSmartAccountEnabled(),d=aa.f.getConnectorId(a);return aa.f.getAuthConnector()&&d===$.f.CONNECTOR_ID.AUTH&&b?c.c`
      <wui-list-item
        icon="user"
        ?rounded=${!0}
        ?chevron=${!0}
        @click=${this.onSmartAccountSettings.bind(this)}
        data-testid="account-smart-account-settings-button"
      >
        <wui-text variant="lg-regular" color="primary">Smart Account Settings</wui-text>
      </wui-list-item>
    `:null}onChooseName(){ac.f.push("ChooseAccountName")}onNetworks(){this.isAllowedNetworkSwitch()&&ac.f.push("Networks")}async onDisconnect(){try{this.disconnecting=!0;let a=this.network?.chainNamespace,b=_.f.getConnections(a).length>0,c=a&&aa.f.state.activeConnectorIds[a],d=this.remoteFeatures?.multiWallet;await _.f.disconnect(d?{id:c,namespace:a}:{}),b&&d&&(ac.f.push("ProfileWallets"),ad.f.showSuccess("Wallet deleted"))}catch{P.f.sendEvent({type:"track",event:"DISCONNECT_ERROR",properties:{message:"Failed to disconnect"}}),ad.f.showError("Failed to disconnect")}finally{this.disconnecting=!1}}onGoToUpgradeView(){P.f.sendEvent({type:"track",event:"EMAIL_UPGRADE_FROM_MODAL"}),ac.f.push("UpgradeEmailWallet")}onSmartAccountSettings(){ac.f.push("SmartAccountSettings")}};am([(0,e.f)()],an.prototype,"address",void 0),am([(0,e.f)()],an.prototype,"profileImage",void 0),am([(0,e.f)()],an.prototype,"profileName",void 0),am([(0,e.f)()],an.prototype,"network",void 0),am([(0,e.f)()],an.prototype,"disconnecting",void 0),am([(0,e.f)()],an.prototype,"remoteFeatures",void 0),an=am([(0,m.f)("w3m-account-settings-view")],an),a.s(["W3mAccountSettingsView",0,an],269311);var ao=b,ap=b,aq=a.i(849694),ar=a.i(564126);a.i(534420),a.i(443452);var as=b,at=b;let au=q.m`
  :host {
    flex: 1;
    height: 100%;
  }

  button {
    width: 100%;
    height: 100%;
    display: inline-flex;
    align-items: center;
    padding: ${({spacing:a})=>a[1]} ${({spacing:a})=>a[2]};
    column-gap: ${({spacing:a})=>a[1]};
    color: ${({tokens:a})=>a.theme.textSecondary};
    border-radius: ${({borderRadius:a})=>a[20]};
    background-color: transparent;
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color;
  }

  /* -- Hover & Active states ----------------------------------------------------------- */
  button[data-active='true'] {
    color: ${({tokens:a})=>a.theme.textPrimary};
    background-color: ${({tokens:a})=>a.theme.foregroundTertiary};
  }

  button:hover:enabled:not([data-active='true']),
  button:active:enabled:not([data-active='true']) {
    wui-text,
    wui-icon {
      color: ${({tokens:a})=>a.theme.textPrimary};
    }
  }
`;var av=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aw={lg:"lg-regular",md:"md-regular",sm:"sm-regular"},ax={lg:"md",md:"sm",sm:"sm"},ay=class extends at.f{constructor(){super(...arguments),this.icon="mobile",this.size="md",this.label="",this.active=!1}render(){return c.c`
      <button data-active=${this.active}>
        ${this.icon?c.c`<wui-icon size=${ax[this.size]} name=${this.icon}></wui-icon>`:""}
        <wui-text variant=${aw[this.size]}> ${this.label} </wui-text>
      </button>
    `}};ay.styles=[o.e,o.j,au],av([(0,d.f)()],ay.prototype,"icon",void 0),av([(0,d.f)()],ay.prototype,"size",void 0),av([(0,d.f)()],ay.prototype,"label",void 0),av([(0,d.f)({type:Boolean})],ay.prototype,"active",void 0),ay=av([(0,m.f)("wui-tab-item")],ay);let az=q.m`
  :host {
    display: inline-flex;
    align-items: center;
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    border-radius: ${({borderRadius:a})=>a[32]};
    padding: ${({spacing:a})=>a["01"]};
    box-sizing: border-box;
  }

  :host([data-size='sm']) {
    height: 26px;
  }

  :host([data-size='md']) {
    height: 36px;
  }
`;var aA=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aB=class extends as.f{constructor(){super(...arguments),this.tabs=[],this.onTabChange=()=>null,this.size="md",this.activeTab=0}render(){return this.dataset.size=this.size,this.tabs.map((a,b)=>{let d=b===this.activeTab;return c.c`
        <wui-tab-item
          @click=${()=>this.onTabClick(b)}
          icon=${a.icon}
          size=${this.size}
          label=${a.label}
          ?active=${d}
          data-active=${d}
          data-testid="tab-${a.label?.toLowerCase()}"
        ></wui-tab-item>
      `})}onTabClick(a){this.activeTab=a,this.onTabChange(a)}};aB.styles=[o.e,o.j,az],aA([(0,d.f)({type:Array})],aB.prototype,"tabs",void 0),aA([(0,d.f)()],aB.prototype,"onTabChange",void 0),aA([(0,d.f)()],aB.prototype,"size",void 0),aA([(0,e.f)()],aB.prototype,"activeTab",void 0),aB=aA([(0,m.f)("wui-tabs")],aB),a.s([],359072),a.i(988016),a.i(604415);var aC=a.i(979484);let aD=q.m`
  wui-icon-link {
    margin-right: calc(${({spacing:a})=>a["8"]} * -1);
  }

  wui-notice-card {
    margin-bottom: ${({spacing:a})=>a["1"]};
  }

  wui-list-item > wui-text {
    flex: 1;
  }

  w3m-transactions-view {
    max-height: 200px;
  }

  .balance-container {
    display: inline;
  }

  .tab-content-container {
    height: 300px;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
  }

  .symbol {
    transform: translateY(-2px);
  }

  .tab-content-container::-webkit-scrollbar {
    display: none;
  }

  .account-button {
    width: auto;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: ${({spacing:a})=>a["3"]};
    height: 48px;
    padding: ${({spacing:a})=>a["2"]};
    padding-right: ${({spacing:a})=>a["3"]};
    box-shadow: inset 0 0 0 1px ${({tokens:a})=>a.theme.foregroundPrimary};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[6]};
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
  }

  .account-button:hover {
    background-color: ${({tokens:a})=>a.core.glass010};
  }

  .avatar-container {
    position: relative;
  }

  wui-avatar.avatar {
    width: 32px;
    height: 32px;
    box-shadow: 0 0 0 2px ${({tokens:a})=>a.core.glass010};
  }

  wui-wallet-switch {
    margin-top: ${({spacing:a})=>a["2"]};
  }

  wui-avatar.network-avatar {
    width: 16px;
    height: 16px;
    position: absolute;
    left: 100%;
    top: 100%;
    transform: translate(-75%, -75%);
    box-shadow: 0 0 0 2px ${({tokens:a})=>a.core.glass010};
  }

  .account-links {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .account-links wui-flex {
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1;
    background: red;
    align-items: center;
    justify-content: center;
    height: 48px;
    padding: 10px;
    flex: 1 0 0;
    border-radius: var(--XS, 16px);
    border: 1px solid var(--dark-accent-glass-010, rgba(71, 161, 255, 0.1));
    background: var(--dark-accent-glass-010, rgba(71, 161, 255, 0.1));
    transition:
      background-color ${({durations:a})=>a.md}
        ${({easings:a})=>a["ease-out-power-1"]},
      opacity ${({durations:a})=>a.md} ${({easings:a})=>a["ease-out-power-1"]};
    will-change: background-color, opacity;
  }

  .account-links wui-flex:hover {
    background: var(--dark-accent-glass-015, rgba(71, 161, 255, 0.15));
  }

  .account-links wui-flex wui-icon {
    width: var(--S, 20px);
    height: var(--S, 20px);
  }

  .account-links wui-flex wui-icon svg path {
    stroke: #667dff;
  }
`;var aE=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aF=class extends ap.f{constructor(){super(),this.unsubscribe=[],this.caipAddress=i.f.getAccountData()?.caipAddress,this.address=j.f.getPlainAddress(i.f.getAccountData()?.caipAddress),this.profileImage=i.f.getAccountData()?.profileImage,this.profileName=i.f.getAccountData()?.profileName,this.disconnecting=!1,this.balance=i.f.getAccountData()?.balance,this.balanceSymbol=i.f.getAccountData()?.balanceSymbol,this.features=l.f.state.features,this.remoteFeatures=l.f.state.remoteFeatures,this.namespace=i.f.state.activeChain,this.activeConnectorIds=aa.f.state.activeConnectorIds,this.unsubscribe.push(i.f.subscribeChainProp("accountState",a=>{this.address=j.f.getPlainAddress(a?.caipAddress),this.caipAddress=a?.caipAddress,this.balance=a?.balance,this.balanceSymbol=a?.balanceSymbol,this.profileName=a?.profileName,this.profileImage=a?.profileImage}),l.f.subscribeKey("features",a=>this.features=a),l.f.subscribeKey("remoteFeatures",a=>this.remoteFeatures=a),aa.f.subscribeKey("activeConnectorIds",a=>{this.activeConnectorIds=a}),i.f.subscribeKey("activeChain",a=>this.namespace=a),i.f.subscribeKey("activeCaipNetwork",a=>{a?.chainNamespace&&(this.namespace=a?.chainNamespace)}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){if(!this.caipAddress||!this.namespace)return null;let a=this.activeConnectorIds[this.namespace],b=a?aa.f.getConnectorById(a):void 0,d=h.f.getConnectorImage(b),{value:e,decimals:g,symbol:i}=j.f.parseBalance(this.balance,this.balanceSymbol);return c.c`<wui-flex
        flexDirection="column"
        .padding=${["0","5","4","5"]}
        alignItems="center"
        gap="3"
      >
        <wui-avatar
          alt=${(0,f.f)(this.caipAddress)}
          address=${(0,f.f)(j.f.getPlainAddress(this.caipAddress))}
          imageSrc=${(0,f.f)(null===this.profileImage?void 0:this.profileImage)}
          data-testid="single-account-avatar"
        ></wui-avatar>
        <wui-wallet-switch
          profileName=${this.profileName}
          address=${this.address}
          imageSrc=${d}
          alt=${b?.name}
          @click=${this.onGoToProfileWalletsView.bind(this)}
          data-testid="wui-wallet-switch"
        ></wui-wallet-switch>
        <div class="balance-container">
          <wui-text variant="h3-regular" color="primary">${e}</wui-text>
          <wui-text variant="h3-regular" color="secondary">.${g}</wui-text>
          <wui-text variant="h6-medium" color="primary" class="symbol">${i}</wui-text>
        </div>
        ${this.explorerBtnTemplate()}
      </wui-flex>

      <wui-flex flexDirection="column" gap="2" .padding=${["0","3","3","3"]}>
        ${this.authCardTemplate()} <w3m-account-auth-button></w3m-account-auth-button>
        ${this.orderedFeaturesTemplate()} ${this.activityTemplate()}
        <wui-list-item
          .rounded=${!0}
          icon="power"
          iconColor="error"
          ?chevron=${!1}
          .loading=${this.disconnecting}
          .rightIcon=${!1}
          @click=${this.onDisconnect.bind(this)}
          data-testid="disconnect-button"
        >
          <wui-text variant="lg-regular" color="primary">Disconnect</wui-text>
        </wui-list-item>
      </wui-flex>`}fundWalletTemplate(){if(!this.namespace)return null;let a=ab.W.ONRAMP_SUPPORTED_CHAIN_NAMESPACES.includes(this.namespace),b=!!this.features?.receive,d=this.remoteFeatures?.onramp&&a,e=aq.f.isPayWithExchangeEnabled();return d||b||e?c.c`
      <wui-list-item
        .rounded=${!0}
        data-testid="w3m-account-default-fund-wallet-button"
        iconVariant="blue"
        icon="dollar"
        ?chevron=${!0}
        @click=${this.handleClickFundWallet.bind(this)}
      >
        <wui-text variant="lg-regular" color="primary">Fund wallet</wui-text>
      </wui-list-item>
    `:null}orderedFeaturesTemplate(){return(this.features?.walletFeaturesOrder||ab.W.DEFAULT_FEATURES.walletFeaturesOrder).map(a=>{switch(a){case"onramp":return this.fundWalletTemplate();case"swaps":return this.swapsTemplate();case"send":return this.sendTemplate();default:return null}})}activityTemplate(){return this.namespace&&this.remoteFeatures?.activity&&ab.W.ACTIVITY_ENABLED_CHAIN_NAMESPACES.includes(this.namespace)?c.c` <wui-list-item
          .rounded=${!0}
          icon="clock"
          ?chevron=${!0}
          @click=${this.onTransactions.bind(this)}
          data-testid="w3m-account-default-activity-button"
        >
          <wui-text variant="lg-regular" color="primary">Activity</wui-text>
        </wui-list-item>`:null}swapsTemplate(){let a=this.remoteFeatures?.swaps,b=i.f.state.activeChain===$.f.CHAIN.EVM;return a&&b?c.c`
      <wui-list-item
        .rounded=${!0}
        icon="recycleHorizontal"
        ?chevron=${!0}
        @click=${this.handleClickSwap.bind(this)}
        data-testid="w3m-account-default-swaps-button"
      >
        <wui-text variant="lg-regular" color="primary">Swap</wui-text>
      </wui-list-item>
    `:null}sendTemplate(){let a=this.features?.send,b=i.f.state.activeChain;if(!b)throw Error("SendController:sendTemplate - namespace is required");let d=ab.W.SEND_SUPPORTED_NAMESPACES.includes(b);return a&&d?c.c`
      <wui-list-item
        .rounded=${!0}
        icon="send"
        ?chevron=${!0}
        @click=${this.handleClickSend.bind(this)}
        data-testid="w3m-account-default-send-button"
      >
        <wui-text variant="lg-regular" color="primary">Send</wui-text>
      </wui-list-item>
    `:null}authCardTemplate(){let a=i.f.state.activeChain;if(!a)throw Error("AuthCardTemplate:authCardTemplate - namespace is required");let b=aa.f.getConnectorId(a),d=aa.f.getAuthConnector(),{origin:e}=location;return!d||b!==$.f.CONNECTOR_ID.AUTH||e.includes(ab.W.SECURE_SITE)?null:c.c`
      <wui-notice-card
        @click=${this.onGoToUpgradeView.bind(this)}
        label="Upgrade your wallet"
        description="Transition to a self-custodial wallet"
        icon="wallet"
        data-testid="w3m-wallet-upgrade-card"
      ></wui-notice-card>
    `}handleClickFundWallet(){ac.f.push("FundWallet")}handleClickSwap(){ac.f.push("Swap")}handleClickSend(){ac.f.push("WalletSend")}explorerBtnTemplate(){return i.f.getAccountData()?.addressExplorerUrl?c.c`
      <wui-button size="md" variant="accent-primary" @click=${this.onExplorer.bind(this)}>
        <wui-icon size="sm" color="inherit" slot="iconLeft" name="compass"></wui-icon>
        Block Explorer
        <wui-icon size="sm" color="inherit" slot="iconRight" name="externalLink"></wui-icon>
      </wui-button>
    `:null}onTransactions(){P.f.sendEvent({type:"track",event:"CLICK_TRANSACTIONS",properties:{isSmartAccount:(0,ar.P)(i.f.state.activeChain)===aC.P.ACCOUNT_TYPES.SMART_ACCOUNT}}),ac.f.push("Transactions")}async onDisconnect(){try{this.disconnecting=!0;let a=_.f.getConnections(this.namespace).length>0,b=this.namespace&&aa.f.state.activeConnectorIds[this.namespace],c=this.remoteFeatures?.multiWallet;await _.f.disconnect(c?{id:b,namespace:this.namespace}:{}),a&&c&&(ac.f.push("ProfileWallets"),ad.f.showSuccess("Wallet deleted"))}catch{P.f.sendEvent({type:"track",event:"DISCONNECT_ERROR",properties:{message:"Failed to disconnect"}}),ad.f.showError("Failed to disconnect")}finally{this.disconnecting=!1}}onExplorer(){let a=i.f.getAccountData()?.addressExplorerUrl;a&&j.f.openHref(a,"_blank")}onGoToUpgradeView(){P.f.sendEvent({type:"track",event:"EMAIL_UPGRADE_FROM_MODAL"}),ac.f.push("UpgradeEmailWallet")}onGoToProfileWalletsView(){ac.f.push("ProfileWallets")}};aF.styles=aD,aE([(0,e.f)()],aF.prototype,"caipAddress",void 0),aE([(0,e.f)()],aF.prototype,"address",void 0),aE([(0,e.f)()],aF.prototype,"profileImage",void 0),aE([(0,e.f)()],aF.prototype,"profileName",void 0),aE([(0,e.f)()],aF.prototype,"disconnecting",void 0),aE([(0,e.f)()],aF.prototype,"balance",void 0),aE([(0,e.f)()],aF.prototype,"balanceSymbol",void 0),aE([(0,e.f)()],aF.prototype,"features",void 0),aE([(0,e.f)()],aF.prototype,"remoteFeatures",void 0),aE([(0,e.f)()],aF.prototype,"namespace",void 0),aE([(0,e.f)()],aF.prototype,"activeConnectorIds",void 0),aF=aE([(0,m.f)("w3m-account-default-widget")],aF);var aG=b,aH=a.i(770850),aI=b;let aJ=q.m`
  span {
    font-weight: 500;
    font-size: 38px;
    color: ${({tokens:a})=>a.theme.textPrimary};
    line-height: 38px;
    letter-spacing: -2%;
    text-align: center;
    font-family: var(--apkt-fontFamily-regular);
  }

  .pennies {
    color: ${({tokens:a})=>a.theme.textSecondary};
  }
`;var aK=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aL=class extends aI.f{constructor(){super(...arguments),this.dollars="0",this.pennies="00"}render(){return c.c`<span>$${this.dollars}<span class="pennies">.${this.pennies}</span></span>`}};aL.styles=[o.e,aJ],aK([(0,d.f)()],aL.prototype,"dollars",void 0),aK([(0,d.f)()],aL.prototype,"pennies",void 0),aL=aK([(0,m.f)("wui-balance")],aL);var aM=b;let aN=q.m`
  :host {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    position: relative;
  }

  wui-icon {
    position: absolute;
    width: 12px !important;
    height: 4px !important;
  }

  /* -- Variants --------------------------------------------------------- */
  :host([data-variant='fill']) {
    background-color: ${({colors:a})=>a.neutrals100};
  }

  :host([data-variant='shade']) {
    background-color: ${({colors:a})=>a.neutrals900};
  }

  :host([data-variant='fill']) > wui-text {
    color: ${({colors:a})=>a.black};
  }

  :host([data-variant='shade']) > wui-text {
    color: ${({colors:a})=>a.white};
  }

  :host([data-variant='fill']) > wui-icon {
    color: ${({colors:a})=>a.neutrals100};
  }

  :host([data-variant='shade']) > wui-icon {
    color: ${({colors:a})=>a.neutrals900};
  }

  /* -- Sizes --------------------------------------------------------- */
  :host([data-size='sm']) {
    padding: ${({spacing:a})=>a[1]} ${({spacing:a})=>a[2]};
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  :host([data-size='md']) {
    padding: ${({spacing:a})=>a[2]} ${({spacing:a})=>a[3]};
    border-radius: ${({borderRadius:a})=>a[3]};
  }

  /* -- Placements --------------------------------------------------------- */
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
`;var aO=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aP={sm:"sm-regular",md:"md-regular"},aQ=class extends aM.f{constructor(){super(...arguments),this.placement="top",this.variant="fill",this.size="md",this.message=""}render(){return this.dataset.variant=this.variant,this.dataset.size=this.size,c.c`<wui-icon data-placement=${this.placement} size="inherit" name="cursor"></wui-icon>
      <wui-text variant=${aP[this.size]}>${this.message}</wui-text>`}};aQ.styles=[o.e,o.j,aN],aO([(0,d.f)()],aQ.prototype,"placement",void 0),aO([(0,d.f)()],aQ.prototype,"variant",void 0),aO([(0,d.f)()],aQ.prototype,"size",void 0),aO([(0,d.f)()],aQ.prototype,"message",void 0),aQ=aO([(0,m.f)("wui-tooltip")],aQ);var aR=a.i(305840),aS=b;a.i(389676);let aT=z.m`
  :host {
    width: 100%;
    max-height: 280px;
    overflow: scroll;
    scrollbar-width: none;
  }

  :host::-webkit-scrollbar {
    display: none;
  }
`,aU=class extends aS.f{render(){return c.c`<w3m-activity-list page="account"></w3m-activity-list>`}};aU.styles=aT,aU=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,m.f)("w3m-account-activity-widget")],aU);var aV=b,aW=b;a.i(630352);let aX=q.m`
  :host {
    width: 100%;
  }

  button {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: ${({spacing:a})=>a[4]};
    padding: ${({spacing:a})=>a[4]};
    background-color: transparent;
    border-radius: ${({borderRadius:a})=>a[4]};
  }

  wui-text {
    max-width: 174px;
  }

  .tag-container {
    width: fit-content;
  }

  @media (hover: hover) {
    button:hover:enabled {
      background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    }
  }
`;var aY=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aZ=class extends aW.f{constructor(){super(...arguments),this.icon="card",this.text="",this.description="",this.tag=void 0,this.disabled=!1}render(){return c.c`
      <button ?disabled=${this.disabled}>
        <wui-flex alignItems="center" gap="3">
          <wui-icon-box padding="2" color="secondary" icon=${this.icon} size="lg"></wui-icon-box>
          <wui-flex flexDirection="column" gap="1">
            <wui-text variant="md-medium" color="primary">${this.text}</wui-text>
            ${this.description?c.c`<wui-text variant="md-regular" color="secondary">
                  ${this.description}</wui-text
                >`:null}
          </wui-flex>
        </wui-flex>

        <wui-flex class="tag-container" alignItems="center" gap="1" justifyContent="flex-end">
          ${this.tag?c.c`<wui-tag tagType="main" size="sm">${this.tag}</wui-tag>`:null}
          <wui-icon size="md" name="chevronRight" color="default"></wui-icon>
        </wui-flex>
      </button>
    `}};aZ.styles=[o.e,o.j,aX],aY([(0,d.f)()],aZ.prototype,"icon",void 0),aY([(0,d.f)()],aZ.prototype,"text",void 0),aY([(0,d.f)()],aZ.prototype,"description",void 0),aY([(0,d.f)()],aZ.prototype,"tag",void 0),aY([(0,d.f)({type:Boolean})],aZ.prototype,"disabled",void 0),aZ=aY([(0,m.f)("wui-list-description")],aZ),a.i(923838);let a$=z.m`
  :host {
    width: 100%;
  }

  wui-flex {
    width: 100%;
  }

  .contentContainer {
    max-height: 280px;
    overflow: scroll;
    scrollbar-width: none;
  }

  .contentContainer::-webkit-scrollbar {
    display: none;
  }
`;var a_=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let a0=class extends aV.f{constructor(){super(),this.unsubscribe=[],this.tokenBalance=i.f.getAccountData()?.tokenBalance,this.remoteFeatures=l.f.state.remoteFeatures,this.unsubscribe.push(i.f.subscribeChainProp("accountState",a=>{this.tokenBalance=a?.tokenBalance}),l.f.subscribeKey("remoteFeatures",a=>{this.remoteFeatures=a}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`${this.tokenTemplate()}`}tokenTemplate(){return this.tokenBalance&&this.tokenBalance?.length>0?c.c`<wui-flex class="contentContainer" flexDirection="column" gap="2">
        ${this.tokenItemTemplate()}
      </wui-flex>`:c.c` <wui-flex flexDirection="column">
      ${this.onRampTemplate()}
      <wui-list-description
        @click=${this.onReceiveClick.bind(this)}
        text="Receive funds"
        description="Scan the QR code and receive funds"
        icon="qrCode"
        iconColor="fg-200"
        iconBackgroundColor="fg-200"
        data-testid="w3m-account-receive-button"
      ></wui-list-description
    ></wui-flex>`}onRampTemplate(){return this.remoteFeatures?.onramp?c.c`<wui-list-description
        @click=${this.onBuyClick.bind(this)}
        text="Buy Crypto"
        description="Easy with card or bank account"
        icon="card"
        iconColor="success-100"
        iconBackgroundColor="success-100"
        tag="popular"
        data-testid="w3m-account-onramp-button"
      ></wui-list-description>`:c.c``}tokenItemTemplate(){return this.tokenBalance?.map(a=>c.c`<wui-list-token
          tokenName=${a.name}
          tokenImageUrl=${a.iconUrl}
          tokenAmount=${a.quantity.numeric}
          tokenValue=${a.value}
          tokenCurrency=${a.symbol}
        ></wui-list-token>`)}onReceiveClick(){ac.f.push("WalletReceive")}onBuyClick(){P.f.sendEvent({type:"track",event:"SELECT_BUY_CRYPTO",properties:{isSmartAccount:(0,ar.P)(i.f.state.activeChain)===aC.P.ACCOUNT_TYPES.SMART_ACCOUNT}}),ac.f.push("OnRampProviders")}};a0.styles=a$,a_([(0,e.f)()],a0.prototype,"tokenBalance",void 0),a_([(0,e.f)()],a0.prototype,"remoteFeatures",void 0),a0=a_([(0,m.f)("w3m-account-tokens-widget")],a0),a.i(741611),a.i(748449);let a1=q.m`
  wui-flex {
    width: 100%;
  }

  wui-promo {
    position: absolute;
    top: -32px;
  }

  wui-profile-button {
    margin-top: calc(-1 * ${({spacing:a})=>a["4"]});
  }

  wui-promo + wui-profile-button {
    margin-top: ${({spacing:a})=>a["4"]};
  }

  wui-tabs {
    width: 100%;
  }

  .contentContainer {
    height: 280px;
  }

  .contentContainer > wui-icon-box {
    width: 40px;
    height: 40px;
    border-radius: ${({borderRadius:a})=>a["3"]};
  }

  .contentContainer > .textContent {
    width: 65%;
  }
`;var a2=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let a3=class extends aG.f{constructor(){super(...arguments),this.unsubscribe=[],this.network=i.f.state.activeCaipNetwork,this.profileName=i.f.getAccountData()?.profileName,this.address=i.f.getAccountData()?.address,this.currentTab=i.f.getAccountData()?.currentTab,this.tokenBalance=i.f.getAccountData()?.tokenBalance,this.features=l.f.state.features,this.namespace=i.f.state.activeChain,this.activeConnectorIds=aa.f.state.activeConnectorIds,this.remoteFeatures=l.f.state.remoteFeatures}firstUpdated(){i.f.fetchTokenBalance(),this.unsubscribe.push(i.f.subscribeChainProp("accountState",a=>{a?.address?(this.address=a.address,this.profileName=a.profileName,this.currentTab=a.currentTab,this.tokenBalance=a.tokenBalance):k.f.close()}),aa.f.subscribeKey("activeConnectorIds",a=>{this.activeConnectorIds=a}),i.f.subscribeKey("activeChain",a=>this.namespace=a),i.f.subscribeKey("activeCaipNetwork",a=>this.network=a),l.f.subscribeKey("features",a=>this.features=a),l.f.subscribeKey("remoteFeatures",a=>this.remoteFeatures=a)),this.watchSwapValues()}disconnectedCallback(){this.unsubscribe.forEach(a=>a()),clearInterval(this.watchTokenBalance)}render(){if(!this.address)throw Error("w3m-account-features-widget: No account provided");if(!this.namespace)return null;let a=this.activeConnectorIds[this.namespace],b=a?aa.f.getConnectorById(a):void 0,{icon:d,iconSize:e}=this.getAuthData();return c.c`<wui-flex
      flexDirection="column"
      .padding=${["0","3","4","3"]}
      alignItems="center"
      gap="4"
      data-testid="w3m-account-wallet-features-widget"
    >
      <wui-flex flexDirection="column" justifyContent="center" alignItems="center" gap="2">
        <wui-wallet-switch
          profileName=${this.profileName}
          address=${this.address}
          icon=${d}
          iconSize=${e}
          alt=${b?.name}
          @click=${this.onGoToProfileWalletsView.bind(this)}
          data-testid="wui-wallet-switch"
        ></wui-wallet-switch>

        ${this.tokenBalanceTemplate()}
      </wui-flex>
      ${this.orderedWalletFeatures()} ${this.tabsTemplate()} ${this.listContentTemplate()}
    </wui-flex>`}orderedWalletFeatures(){let a=this.features?.walletFeaturesOrder||ab.W.DEFAULT_FEATURES.walletFeaturesOrder;if(a.every(a=>"send"===a||"receive"===a?!this.features?.[a]:"swaps"!==a&&"onramp"!==a||!this.remoteFeatures?.[a]))return null;let b=[...new Set(a.map(a=>"receive"===a||"onramp"===a?"fund":a))];return c.c`<wui-flex gap="2">
      ${b.map(a=>{switch(a){case"fund":return this.fundWalletTemplate();case"swaps":return this.swapsTemplate();case"send":return this.sendTemplate();default:return null}})}
    </wui-flex>`}fundWalletTemplate(){if(!this.namespace)return null;let a=ab.W.ONRAMP_SUPPORTED_CHAIN_NAMESPACES.includes(this.namespace),b=this.features?.receive,d=this.remoteFeatures?.onramp&&a,e=aq.f.isPayWithExchangeEnabled();return d||b||e?c.c`
      <w3m-tooltip-trigger text="Fund wallet">
        <wui-button
          data-testid="wallet-features-fund-wallet-button"
          @click=${this.onFundWalletClick.bind(this)}
          variant="accent-secondary"
          size="lg"
          fullWidth
        >
          <wui-icon name="dollar"></wui-icon>
        </wui-button>
      </w3m-tooltip-trigger>
    `:null}swapsTemplate(){let a=this.remoteFeatures?.swaps,b=i.f.state.activeChain===$.f.CHAIN.EVM;return a&&b?c.c`
      <w3m-tooltip-trigger text="Swap">
        <wui-button
          fullWidth
          data-testid="wallet-features-swaps-button"
          @click=${this.onSwapClick.bind(this)}
          variant="accent-secondary"
          size="lg"
        >
          <wui-icon name="recycleHorizontal"></wui-icon>
        </wui-button>
      </w3m-tooltip-trigger>
    `:null}sendTemplate(){let a=this.features?.send,b=i.f.state.activeChain,d=ab.W.SEND_SUPPORTED_NAMESPACES.includes(b);return a&&d?c.c`
      <w3m-tooltip-trigger text="Send">
        <wui-button
          fullWidth
          data-testid="wallet-features-send-button"
          @click=${this.onSendClick.bind(this)}
          variant="accent-secondary"
          size="lg"
        >
          <wui-icon name="send"></wui-icon>
        </wui-button>
      </w3m-tooltip-trigger>
    `:null}watchSwapValues(){this.watchTokenBalance=setInterval(()=>i.f.fetchTokenBalance(a=>this.onTokenBalanceError(a)),1e4)}onTokenBalanceError(a){a instanceof Error&&a.cause instanceof Response&&a.cause.status===$.f.HTTP_STATUS_CODES.SERVICE_UNAVAILABLE&&clearInterval(this.watchTokenBalance)}listContentTemplate(){return 0===this.currentTab?c.c`<w3m-account-tokens-widget></w3m-account-tokens-widget>`:1===this.currentTab?c.c`<w3m-account-activity-widget></w3m-account-activity-widget>`:c.c`<w3m-account-tokens-widget></w3m-account-tokens-widget>`}tokenBalanceTemplate(){if(this.tokenBalance&&this.tokenBalance?.length>=0){let a=j.f.calculateBalance(this.tokenBalance),{dollars:b="0",pennies:d="00"}=j.f.formatTokenBalance(a);return c.c`<wui-balance dollars=${b} pennies=${d}></wui-balance>`}return c.c`<wui-balance dollars="0" pennies="00"></wui-balance>`}tabsTemplate(){let a=aR.f.getTabsByNamespace(i.f.state.activeChain);return 0===a.length?null:c.c`<wui-tabs
      .onTabChange=${this.onTabChange.bind(this)}
      .activeTab=${this.currentTab}
      .tabs=${a}
    ></wui-tabs>`}onTabChange(a){i.f.setAccountProp("currentTab",a,this.namespace)}onFundWalletClick(){ac.f.push("FundWallet")}onSwapClick(){this.network?.caipNetworkId&&!ab.W.SWAP_SUPPORTED_NETWORKS.includes(this.network?.caipNetworkId)?ac.f.push("UnsupportedChain",{swapUnsupportedChain:!0}):(P.f.sendEvent({type:"track",event:"OPEN_SWAP",properties:{network:this.network?.caipNetworkId||"",isSmartAccount:(0,ar.P)(i.f.state.activeChain)===aC.P.ACCOUNT_TYPES.SMART_ACCOUNT}}),ac.f.push("Swap"))}getAuthData(){let a=aj.f.getConnectedSocialProvider(),b=aj.f.getConnectedSocialUsername(),c=aa.f.getAuthConnector(),d=c?.provider.getEmail()??"";return{name:aH.f.getAuthName({email:d,socialUsername:b,socialProvider:a}),icon:a??"mail",iconSize:a?"xl":"md"}}onGoToProfileWalletsView(){ac.f.push("ProfileWallets")}onSendClick(){P.f.sendEvent({type:"track",event:"OPEN_SEND",properties:{network:this.network?.caipNetworkId||"",isSmartAccount:(0,ar.P)(i.f.state.activeChain)===aC.P.ACCOUNT_TYPES.SMART_ACCOUNT}}),ac.f.push("WalletSend")}};a3.styles=a1,a2([(0,e.f)()],a3.prototype,"watchTokenBalance",void 0),a2([(0,e.f)()],a3.prototype,"network",void 0),a2([(0,e.f)()],a3.prototype,"profileName",void 0),a2([(0,e.f)()],a3.prototype,"address",void 0),a2([(0,e.f)()],a3.prototype,"currentTab",void 0),a2([(0,e.f)()],a3.prototype,"tokenBalance",void 0),a2([(0,e.f)()],a3.prototype,"features",void 0),a2([(0,e.f)()],a3.prototype,"namespace",void 0),a2([(0,e.f)()],a3.prototype,"activeConnectorIds",void 0),a2([(0,e.f)()],a3.prototype,"remoteFeatures",void 0),a3=a2([(0,m.f)("w3m-account-wallet-features-widget")],a3);var a4=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let a5=class extends ao.f{constructor(){super(),this.unsubscribe=[],this.namespace=i.f.state.activeChain,this.unsubscribe.push(i.f.subscribeKey("activeChain",a=>{this.namespace=a}))}render(){if(!this.namespace)return null;let a=aa.f.getConnectorId(this.namespace),b=aa.f.getAuthConnector();return c.c`
      ${b&&a===$.f.CONNECTOR_ID.AUTH?this.walletFeaturesTemplate():this.defaultTemplate()}
    `}walletFeaturesTemplate(){return c.c`<w3m-account-wallet-features-widget></w3m-account-wallet-features-widget>`}defaultTemplate(){return c.c`<w3m-account-default-widget></w3m-account-default-widget>`}};a4([(0,e.f)()],a5.prototype,"namespace",void 0),a5=a4([(0,m.f)("w3m-account-view")],a5),a.s(["W3mAccountView",0,a5],979890);var a6=b;a.i(653976);var a7=a.i(293090),a8=a.i(150576),a9=a.i(210087),ba=a.i(608601),bb=b;a.i(695553),a.i(720226);let bc=q.m`
  wui-image {
    width: 24px;
    height: 24px;
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  wui-image,
  .icon-box {
    width: 32px;
    height: 32px;
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  wui-icon:not(.custom-icon, .icon-badge) {
    cursor: pointer;
  }

  .icon-box {
    position: relative;
    border-radius: ${({borderRadius:a})=>a[2]};
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  .icon-badge {
    position: absolute;
    top: 18px;
    left: 23px;
    z-index: 3;
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border: 2px solid ${({tokens:a})=>a.theme.backgroundPrimary};
    border-radius: 50%;
  }

  .icon-badge {
    width: 16px;
    height: 16px;
  }
`;var bd=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let be=class extends bb.f{constructor(){super(...arguments),this.address="",this.profileName="",this.content=[],this.alt="",this.imageSrc="",this.icon=void 0,this.iconSize="md",this.iconBadge=void 0,this.iconBadgeSize="md",this.buttonVariant="neutral-primary",this.enableMoreButton=!1,this.charsStart=4,this.charsEnd=6}render(){return c.c`
      <wui-flex flexDirection="column" rowgap="2">
        ${this.topTemplate()} ${this.bottomTemplate()}
      </wui-flex>
    `}topTemplate(){return c.c`
      <wui-flex alignItems="flex-start" justifyContent="space-between">
        ${this.imageOrIconTemplate()}
        <wui-icon-link
          variant="secondary"
          size="md"
          icon="copy"
          @click=${this.dispatchCopyEvent}
        ></wui-icon-link>
        <wui-icon-link
          variant="secondary"
          size="md"
          icon="externalLink"
          @click=${this.dispatchExternalLinkEvent}
        ></wui-icon-link>
        ${this.enableMoreButton?c.c`<wui-icon-link
              variant="secondary"
              size="md"
              icon="threeDots"
              @click=${this.dispatchMoreButtonEvent}
              data-testid="wui-active-profile-wallet-item-more-button"
            ></wui-icon-link>`:null}
      </wui-flex>
    `}bottomTemplate(){return c.c` <wui-flex flexDirection="column">${this.contentTemplate()}</wui-flex> `}imageOrIconTemplate(){return this.icon?c.c`
        <wui-flex flexGrow="1" alignItems="center">
          <wui-flex alignItems="center" justifyContent="center" class="icon-box">
            <wui-icon size="lg" color="default" name=${this.icon} class="custom-icon"></wui-icon>

            ${this.iconBadge?c.c`<wui-icon
                  color="accent-primary"
                  size="md"
                  name=${this.iconBadge}
                  class="icon-badge"
                ></wui-icon>`:null}
          </wui-flex>
        </wui-flex>
      `:c.c`
      <wui-flex flexGrow="1" alignItems="center">
        <wui-image objectFit="contain" src=${this.imageSrc} alt=${this.alt}></wui-image>
      </wui-flex>
    `}contentTemplate(){return 0===this.content.length?null:c.c`
      <wui-flex flexDirection="column" rowgap="3">
        ${this.content.map(a=>this.labelAndTagTemplate(a))}
      </wui-flex>
    `}labelAndTagTemplate({address:a,profileName:b,label:d,description:e,enableButton:f,buttonType:g,buttonLabel:h,buttonVariant:i,tagVariant:j,tagLabel:k,alignItems:l="flex-end"}){return c.c`
      <wui-flex justifyContent="space-between" alignItems=${l} columngap="1">
        <wui-flex flexDirection="column" rowgap="01">
          ${d?c.c`<wui-text variant="sm-medium" color="secondary">${d}</wui-text>`:null}

          <wui-flex alignItems="center" columngap="1">
            <wui-text variant="md-regular" color="primary">
              ${p.f.getTruncateString({string:b||a,charsStart:b?16:this.charsStart,charsEnd:b?0:this.charsEnd,truncate:b?"end":"middle"})}
            </wui-text>

            ${j&&k?c.c`<wui-tag variant=${j} size="sm">${k}</wui-tag>`:null}
          </wui-flex>

          ${e?c.c`<wui-text variant="sm-regular" color="secondary">${e}</wui-text>`:null}
        </wui-flex>

        ${f?this.buttonTemplate({buttonType:g,buttonLabel:h,buttonVariant:i}):null}
      </wui-flex>
    `}buttonTemplate({buttonType:a,buttonLabel:b,buttonVariant:d}){return c.c`
      <wui-button
        size="sm"
        variant=${d}
        @click=${"disconnect"===a?this.dispatchDisconnectEvent.bind(this):this.dispatchSwitchEvent.bind(this)}
        data-testid=${"disconnect"===a?"wui-active-profile-wallet-item-disconnect-button":"wui-active-profile-wallet-item-switch-button"}
      >
        ${b}
      </wui-button>
    `}dispatchDisconnectEvent(){this.dispatchEvent(new CustomEvent("disconnect",{bubbles:!0,composed:!0}))}dispatchSwitchEvent(){this.dispatchEvent(new CustomEvent("switch",{bubbles:!0,composed:!0}))}dispatchExternalLinkEvent(){this.dispatchEvent(new CustomEvent("externalLink",{bubbles:!0,composed:!0}))}dispatchMoreButtonEvent(){this.dispatchEvent(new CustomEvent("more",{bubbles:!0,composed:!0}))}dispatchCopyEvent(){this.dispatchEvent(new CustomEvent("copy",{bubbles:!0,composed:!0}))}};be.styles=[o.e,o.j,bc],bd([(0,d.f)()],be.prototype,"address",void 0),bd([(0,d.f)()],be.prototype,"profileName",void 0),bd([(0,d.f)({type:Array})],be.prototype,"content",void 0),bd([(0,d.f)()],be.prototype,"alt",void 0),bd([(0,d.f)()],be.prototype,"imageSrc",void 0),bd([(0,d.f)()],be.prototype,"icon",void 0),bd([(0,d.f)()],be.prototype,"iconSize",void 0),bd([(0,d.f)()],be.prototype,"iconBadge",void 0),bd([(0,d.f)()],be.prototype,"iconBadgeSize",void 0),bd([(0,d.f)()],be.prototype,"buttonVariant",void 0),bd([(0,d.f)({type:Boolean})],be.prototype,"enableMoreButton",void 0),bd([(0,d.f)({type:Number})],be.prototype,"charsStart",void 0),bd([(0,d.f)({type:Number})],be.prototype,"charsEnd",void 0),be=bd([(0,m.f)("wui-active-profile-wallet-item")],be),a.i(746650);var bf=b;let bg=q.m`
  wui-image,
  .icon-box {
    width: 32px;
    height: 32px;
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  .right-icon {
    cursor: pointer;
  }

  .icon-box {
    position: relative;
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
  }

  .icon-badge {
    position: absolute;
    top: 18px;
    left: 23px;
    z-index: 3;
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border: 2px solid ${({tokens:a})=>a.theme.backgroundPrimary};
    border-radius: 50%;
  }

  .icon-badge {
    width: 16px;
    height: 16px;
  }
`;var bh=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let bi=class extends bf.f{constructor(){super(...arguments),this.address="",this.profileName="",this.alt="",this.buttonLabel="",this.buttonVariant="accent-primary",this.imageSrc="",this.icon=void 0,this.iconSize="md",this.iconBadgeSize="md",this.rightIcon="signOut",this.rightIconSize="md",this.loading=!1,this.charsStart=4,this.charsEnd=6}render(){return c.c`
      <wui-flex alignItems="center" columngap="2">
        ${this.imageOrIconTemplate()} ${this.labelAndDescriptionTemplate()}
        ${this.buttonActionTemplate()}
      </wui-flex>
    `}imageOrIconTemplate(){return this.icon?c.c`
        <wui-flex alignItems="center" justifyContent="center" class="icon-box">
          <wui-icon size="lg" color="default" name=${this.icon} class="custom-icon"></wui-icon>

          ${this.iconBadge?c.c`<wui-icon
                color="default"
                size="md"
                name=${this.iconBadge}
                class="icon-badge"
              ></wui-icon>`:null}
        </wui-flex>
      `:c.c`<wui-image objectFit="contain" src=${this.imageSrc} alt=${this.alt}></wui-image>`}labelAndDescriptionTemplate(){return c.c`
      <wui-flex
        flexDirection="column"
        flexGrow="1"
        justifyContent="flex-start"
        alignItems="flex-start"
      >
        <wui-text variant="lg-regular" color="primary">
          ${p.f.getTruncateString({string:this.profileName||this.address,charsStart:this.profileName?16:this.charsStart,charsEnd:this.profileName?0:this.charsEnd,truncate:this.profileName?"end":"middle"})}
        </wui-text>
      </wui-flex>
    `}buttonActionTemplate(){return c.c`
      <wui-flex columngap="1" alignItems="center" justifyContent="center">
        <wui-button
          size="sm"
          variant=${this.buttonVariant}
          .loading=${this.loading}
          @click=${this.handleButtonClick}
          data-testid="wui-inactive-profile-wallet-item-button"
        >
          ${this.buttonLabel}
        </wui-button>

        <wui-icon-link
          variant="secondary"
          size="md"
          icon=${(0,f.f)(this.rightIcon)}
          class="right-icon"
          @click=${this.handleIconClick}
        ></wui-icon-link>
      </wui-flex>
    `}handleButtonClick(){this.dispatchEvent(new CustomEvent("buttonClick",{bubbles:!0,composed:!0}))}handleIconClick(){this.dispatchEvent(new CustomEvent("iconClick",{bubbles:!0,composed:!0}))}};bi.styles=[o.e,o.j,bg],bh([(0,d.f)()],bi.prototype,"address",void 0),bh([(0,d.f)()],bi.prototype,"profileName",void 0),bh([(0,d.f)()],bi.prototype,"alt",void 0),bh([(0,d.f)()],bi.prototype,"buttonLabel",void 0),bh([(0,d.f)()],bi.prototype,"buttonVariant",void 0),bh([(0,d.f)()],bi.prototype,"imageSrc",void 0),bh([(0,d.f)()],bi.prototype,"icon",void 0),bh([(0,d.f)()],bi.prototype,"iconSize",void 0),bh([(0,d.f)()],bi.prototype,"iconBadge",void 0),bh([(0,d.f)()],bi.prototype,"iconBadgeSize",void 0),bh([(0,d.f)()],bi.prototype,"rightIcon",void 0),bh([(0,d.f)()],bi.prototype,"rightIconSize",void 0),bh([(0,d.f)({type:Boolean})],bi.prototype,"loading",void 0),bh([(0,d.f)({type:Number})],bi.prototype,"charsStart",void 0),bh([(0,d.f)({type:Number})],bi.prototype,"charsEnd",void 0),bi=bh([(0,m.f)("wui-inactive-profile-wallet-item")],bi),a.i(79929);var bj=a.i(769718);let bk={getAuthData(a){let b=a.connectorId===$.f.CONNECTOR_ID.AUTH;if(!b)return{isAuth:!1,icon:void 0,iconSize:void 0,name:void 0};let c=a?.auth?.name??aj.f.getConnectedSocialProvider(),d=a?.auth?.username??aj.f.getConnectedSocialUsername(),e=aa.f.getAuthConnector(),f=e?.provider.getEmail()??"";return{isAuth:!0,icon:c??"mail",iconSize:c?"xl":"md",name:b?aH.f.getAuthName({email:f,socialUsername:d,socialProvider:c}):void 0}}},bl=q.m`
  :host {
    --connect-scroll--top-opacity: 0;
    --connect-scroll--bottom-opacity: 0;
  }

  .balance-amount {
    flex: 1;
  }

  .wallet-list {
    scrollbar-width: none;
    overflow-y: scroll;
    overflow-x: hidden;
    transition: opacity ${({easings:a})=>a["ease-out-power-1"]}
      ${({durations:a})=>a.md};
    will-change: opacity;
    mask-image: linear-gradient(
      to bottom,
      rgba(0, 0, 0, calc(1 - var(--connect-scroll--top-opacity))) 0px,
      rgba(200, 200, 200, calc(1 - var(--connect-scroll--top-opacity))) 1px,
      black 40px,
      black calc(100% - 40px),
      rgba(155, 155, 155, calc(1 - var(--connect-scroll--bottom-opacity))) calc(100% - 1px),
      rgba(0, 0, 0, calc(1 - var(--connect-scroll--bottom-opacity))) 100%
    );
  }

  .active-wallets {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a["4"]};
  }

  .active-wallets-box {
    height: 330px;
  }

  .empty-wallet-list-box {
    height: 400px;
  }

  .empty-box {
    width: 100%;
    padding: ${({spacing:a})=>a["4"]};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a["4"]};
  }

  wui-separator {
    margin: ${({spacing:a})=>a["2"]} 0 ${({spacing:a})=>a["2"]} 0;
  }

  .active-connection {
    padding: ${({spacing:a})=>a["2"]};
  }

  .recent-connection {
    padding: ${({spacing:a})=>a["2"]} 0 ${({spacing:a})=>a["2"]} 0;
  }

  @media (max-width: 430px) {
    .active-wallets-box,
    .empty-wallet-list-box {
      height: auto;
      max-height: clamp(360px, 470px, 80vh);
    }
  }
`;var bm=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let bn=4,bo=6,bp="md",bq="lightbulb",br=[0,1],bs={eip155:"ethereum",solana:"solana",bip122:"bitcoin",ton:"ton",tron:"tron"},bt=[{namespace:"eip155",icon:bs.eip155,label:"EVM"},{namespace:"solana",icon:bs.solana,label:"Solana"},{namespace:"bip122",icon:bs.bip122,label:"Bitcoin"},{namespace:"ton",icon:bs.ton,label:"Ton"},{namespace:"tron",icon:bs.tron,label:"Tron"}],bu={eip155:{title:"Add EVM Wallet",description:"Add your first EVM wallet"},solana:{title:"Add Solana Wallet",description:"Add your first Solana wallet"},bip122:{title:"Add Bitcoin Wallet",description:"Add your first Bitcoin wallet"},ton:{title:"Add TON Wallet",description:"Add your first TON wallet"},tron:{title:"Add TRON Wallet",description:"Add your first TRON wallet"}},bv=class extends a6.f{constructor(){super(),this.unsubscribers=[],this.currentTab=0,this.namespace=i.f.state.activeChain,this.namespaces=Array.from(i.f.state.chains.keys()),this.caipAddress=void 0,this.profileName=void 0,this.activeConnectorIds=aa.f.state.activeConnectorIds,this.lastSelectedAddress="",this.lastSelectedConnectorId="",this.isSwitching=!1,this.caipNetwork=i.f.state.activeCaipNetwork,this.user=i.f.getAccountData()?.user,this.remoteFeatures=l.f.state.remoteFeatures,this.currentTab=this.namespace?this.namespaces.indexOf(this.namespace):0,this.caipAddress=i.f.getAccountData(this.namespace)?.caipAddress,this.profileName=i.f.getAccountData(this.namespace)?.profileName,this.unsubscribers.push(_.f.subscribeKey("connections",()=>this.onConnectionsChange()),_.f.subscribeKey("recentConnections",()=>this.requestUpdate()),aa.f.subscribeKey("activeConnectorIds",a=>{this.activeConnectorIds=a}),i.f.subscribeKey("activeCaipNetwork",a=>this.caipNetwork=a),i.f.subscribeChainProp("accountState",a=>{this.user=a?.user}),l.f.subscribeKey("remoteFeatures",a=>this.remoteFeatures=a)),this.chainListener=i.f.subscribeChainProp("accountState",a=>{this.caipAddress=a?.caipAddress,this.profileName=a?.profileName},this.namespace)}disconnectedCallback(){this.unsubscribers.forEach(a=>a()),this.resizeObserver?.disconnect(),this.removeScrollListener(),this.chainListener?.()}firstUpdated(){let a=this.shadowRoot?.querySelector(".wallet-list");if(!a)return;let b=()=>this.updateScrollOpacity(a);requestAnimationFrame(b),a.addEventListener("scroll",b),this.resizeObserver=new ResizeObserver(b),this.resizeObserver.observe(a),b()}render(){let a=this.namespace;if(!a)throw Error("Namespace is not set");return c.c`
      <wui-flex flexDirection="column" .padding=${["0","4","4","4"]} gap="4">
        ${this.renderTabs()} ${this.renderHeader(a)} ${this.renderConnections(a)}
        ${this.renderAddConnectionButton(a)}
      </wui-flex>
    `}renderTabs(){let a=this.namespaces.map(a=>bt.find(b=>b.namespace===a)).filter(Boolean);return a.length>1?c.c`
        <wui-tabs
          .onTabChange=${a=>this.handleTabChange(a)}
          .activeTab=${this.currentTab}
          .tabs=${a}
        ></wui-tabs>
      `:null}renderHeader(a){let b=this.getActiveConnections(a).flatMap(({accounts:a})=>a).length+ +!!this.caipAddress;return c.c`
      <wui-flex alignItems="center" columngap="1">
        <wui-icon
          size="sm"
          name=${bs[a]??bs.eip155}
        ></wui-icon>
        <wui-text color="secondary" variant="lg-regular"
          >${b>1?"Wallets":"Wallet"}</wui-text
        >
        <wui-text
          color="primary"
          variant="lg-regular"
          class="balance-amount"
          data-testid="balance-amount"
        >
          ${b}
        </wui-text>
        <wui-link
          color="secondary"
          variant="secondary"
          @click=${()=>_.f.disconnect({namespace:a})}
          ?disabled=${!this.hasAnyConnections(a)}
          data-testid="disconnect-all-button"
        >
          Disconnect All
        </wui-link>
      </wui-flex>
    `}renderConnections(a){let b=this.hasAnyConnections(a);return c.c`
      <wui-flex flexDirection="column" class=${(0,a7.f)({"wallet-list":!0,"active-wallets-box":b,"empty-wallet-list-box":!b})} rowgap="3">
        ${b?this.renderActiveConnections(a):this.renderEmptyState(a)}
      </wui-flex>
    `}renderActiveConnections(a){let b=this.getActiveConnections(a),d=this.activeConnectorIds[a],e=this.getPlainAddress();return c.c`
      ${e||d||b.length>0?c.c`<wui-flex
            flexDirection="column"
            .padding=${["4","0","4","0"]}
            class="active-wallets"
          >
            ${this.renderActiveProfile(a)} ${this.renderActiveConnectionsList(a)}
          </wui-flex>`:null}
      ${this.renderRecentConnections(a)}
    `}renderActiveProfile(a){let b=this.activeConnectorIds[a];if(!b)return null;let{connections:d}=a9.f.getConnectionsData(a),e=aa.f.getConnectorById(b),f=h.f.getConnectorImage(e),g=this.getPlainAddress();if(!g)return null;let i=a===$.f.CHAIN.BITCOIN,j=bk.getAuthData({connectorId:b,accounts:[]}),k=this.getActiveConnections(a).flatMap(a=>a.accounts).length>0,l=d.find(a=>a.connectorId===b),m=l?.accounts.filter(a=>!bj.f.isLowerCaseMatch(a.address,g));return c.c`
      <wui-flex flexDirection="column" .padding=${["0","4","0","4"]}>
        <wui-active-profile-wallet-item
          address=${g}
          alt=${e?.name}
          .content=${this.getProfileContent({address:g,connections:d,connectorId:b,namespace:a})}
          .charsStart=${bn}
          .charsEnd=${bo}
          .icon=${j.icon}
          .iconSize=${j.iconSize}
          .iconBadge=${this.isSmartAccount(g)?bq:void 0}
          .iconBadgeSize=${this.isSmartAccount(g)?bp:void 0}
          imageSrc=${f}
          ?enableMoreButton=${j.isAuth}
          @copy=${()=>this.handleCopyAddress(g)}
          @disconnect=${()=>this.handleDisconnect(a,b)}
          @switch=${()=>{i&&l&&m?.[0]&&this.handleSwitchWallet(l,m[0].address,a)}}
          @externalLink=${()=>this.handleExternalLink(g)}
          @more=${()=>this.handleMore()}
          data-testid="wui-active-profile-wallet-item"
        ></wui-active-profile-wallet-item>
        ${k?c.c`<wui-separator></wui-separator>`:null}
      </wui-flex>
    `}renderActiveConnectionsList(a){let b=this.getActiveConnections(a);return 0===b.length?null:c.c`
      <wui-flex flexDirection="column" .padding=${["0","2","0","2"]}>
        ${this.renderConnectionList(b,!1,a)}
      </wui-flex>
    `}renderRecentConnections(a){let{recentConnections:b}=a9.f.getConnectionsData(a);return 0===b.flatMap(a=>a.accounts).length?null:c.c`
      <wui-flex flexDirection="column" .padding=${["0","2","0","2"]} rowGap="2">
        <wui-text color="secondary" variant="sm-medium" data-testid="recently-connected-text"
          >RECENTLY CONNECTED</wui-text
        >
        <wui-flex flexDirection="column" .padding=${["0","2","0","2"]}>
          ${this.renderConnectionList(b,!0,a)}
        </wui-flex>
      </wui-flex>
    `}renderConnectionList(a,b,d){return a.filter(a=>a.accounts.length>0).map((a,e)=>{let f=aa.f.getConnectorById(a.connectorId),g=h.f.getConnectorImage(f)??"",i=bk.getAuthData(a);return a.accounts.map((f,h)=>{let j=this.isAccountLoading(a.connectorId,f.address);return c.c`
            <wui-flex flexDirection="column">
              ${0!==e||0!==h?c.c`<wui-separator></wui-separator>`:null}
              <wui-inactive-profile-wallet-item
                address=${f.address}
                alt=${a.connectorId}
                buttonLabel=${b?"Connect":"Switch"}
                buttonVariant=${b?"neutral-secondary":"accent-secondary"}
                rightIcon=${b?"bin":"power"}
                rightIconSize="sm"
                class=${b?"recent-connection":"active-connection"}
                data-testid=${b?"recent-connection":"active-connection"}
                imageSrc=${g}
                .iconBadge=${this.isSmartAccount(f.address)?bq:void 0}
                .iconBadgeSize=${this.isSmartAccount(f.address)?bp:void 0}
                .icon=${i.icon}
                .iconSize=${i.iconSize}
                .loading=${j}
                .showBalance=${!1}
                .charsStart=${bn}
                .charsEnd=${bo}
                @buttonClick=${()=>this.handleSwitchWallet(a,f.address,d)}
                @iconClick=${()=>this.handleWalletAction({connection:a,address:f.address,isRecentConnection:b,namespace:d})}
              ></wui-inactive-profile-wallet-item>
            </wui-flex>
          `})})}renderAddConnectionButton(a){if(!this.isMultiWalletEnabled()&&this.caipAddress||!this.hasAnyConnections(a))return null;let{title:b}=this.getChainLabelInfo(a);return c.c`
      <wui-list-item
        variant="icon"
        iconVariant="overlay"
        icon="plus"
        iconSize="sm"
        ?chevron=${!0}
        @click=${()=>this.handleAddConnection(a)}
        data-testid="add-connection-button"
      >
        <wui-text variant="md-medium" color="secondary">${b}</wui-text>
      </wui-list-item>
    `}renderEmptyState(a){let{title:b,description:d}=this.getChainLabelInfo(a);return c.c`
      <wui-flex alignItems="flex-start" class="empty-template" data-testid="empty-template">
        <wui-flex
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          rowgap="3"
          class="empty-box"
        >
          <wui-icon-box size="xl" icon="wallet" color="secondary"></wui-icon-box>

          <wui-flex flexDirection="column" alignItems="center" justifyContent="center" gap="1">
            <wui-text color="primary" variant="lg-regular" data-testid="empty-state-text"
              >No wallet connected</wui-text
            >
            <wui-text color="secondary" variant="md-regular" data-testid="empty-state-description"
              >${d}</wui-text
            >
          </wui-flex>

          <wui-link
            @click=${()=>this.handleAddConnection(a)}
            data-testid="empty-state-button"
            icon="plus"
          >
            ${b}
          </wui-link>
        </wui-flex>
      </wui-flex>
    `}handleTabChange(a){let b=this.namespaces[a];b&&(this.chainListener?.(),this.currentTab=this.namespaces.indexOf(b),this.namespace=b,this.caipAddress=i.f.getAccountData(b)?.caipAddress,this.profileName=i.f.getAccountData(b)?.profileName,this.chainListener=i.f.subscribeChainProp("accountState",a=>{this.caipAddress=a?.caipAddress},b))}async handleSwitchWallet(a,b,c){let d=aa.f.state.filterByNamespace;try{this.isSwitching=!0,this.lastSelectedConnectorId=a.connectorId,this.lastSelectedAddress=b,this.caipNetwork?.chainNamespace!==c&&a?.caipNetwork&&(aa.f.setFilterByNamespace(c),await i.f.switchActiveNetwork(a?.caipNetwork,{throwOnFailure:!0})),await _.f.switchConnection({connection:a,address:b,namespace:c,closeModalOnConnect:!1,onChange({hasSwitchedAccount:a,hasSwitchedWallet:b}){b?ad.f.showSuccess("Wallet switched"):a&&ad.f.showSuccess("Account switched")}})}catch(a){aa.f.setFilterByNamespace(d),ad.f.showError("Failed to switch wallet")}finally{this.isSwitching=!1}}handleWalletAction(a){let{connection:b,address:c,isRecentConnection:d,namespace:e}=a;d?(aj.f.deleteAddressFromConnection({connectorId:b.connectorId,address:c,namespace:e}),_.f.syncStorageConnections(),ad.f.showSuccess("Wallet deleted")):this.handleDisconnect(e,b.connectorId)}async handleDisconnect(a,b){try{await _.f.disconnect({id:b,namespace:a}),ad.f.showSuccess("Wallet disconnected")}catch{ad.f.showError("Failed to disconnect wallet")}}handleCopyAddress(a){j.f.copyToClopboard(a),ad.f.showSuccess("Address copied")}handleMore(){ac.f.push("AccountSettings")}handleExternalLink(a){let b=this.caipNetwork?.blockExplorers?.default.url;b&&j.f.openHref(`${b}/address/${a}`,"_blank")}handleAddConnection(a){aa.f.setFilterByNamespace(a),ac.f.push("Connect",{addWalletForNamespace:a})}getChainLabelInfo(a){return bu[a]??{title:"Add Wallet",description:"Add your first wallet"}}isSmartAccount(a){if(!this.namespace)return!1;let b=this.user?.accounts?.find(a=>"smartAccount"===a.type);return!!b&&!!a&&bj.f.isLowerCaseMatch(b.address,a)}getPlainAddress(){return this.caipAddress?j.f.getPlainAddress(this.caipAddress):void 0}getActiveConnections(a){let b=this.activeConnectorIds[a],{connections:c}=a9.f.getConnectionsData(a),[d]=c.filter(a=>bj.f.isLowerCaseMatch(a.connectorId,b));if(!b)return c;let e=a===$.f.CHAIN.BITCOIN,{address:f}=this.caipAddress?a8.f.parseCaipAddress(this.caipAddress):{},g=[...f?[f]:[]];return e&&d&&(g=d.accounts.map(a=>a.address)||[]),a9.f.excludeConnectorAddressFromConnections({connectorId:b,addresses:g,connections:c})}hasAnyConnections(a){let b=this.getActiveConnections(a),{recentConnections:c}=a9.f.getConnectionsData(a);return!!this.caipAddress||b.length>0||c.length>0}isAccountLoading(a,b){return bj.f.isLowerCaseMatch(this.lastSelectedConnectorId,a)&&bj.f.isLowerCaseMatch(this.lastSelectedAddress,b)&&this.isSwitching}getProfileContent(a){let{address:b,connections:c,connectorId:d,namespace:e}=a,[f]=c.filter(a=>bj.f.isLowerCaseMatch(a.connectorId,d));if(e===$.f.CHAIN.BITCOIN&&f?.accounts.every(a=>"string"==typeof a.type))return this.getBitcoinProfileContent(f.accounts,b);let g=bk.getAuthData({connectorId:d,accounts:[]});return[{address:b,tagLabel:"Active",tagVariant:"success",enableButton:!0,profileName:this.profileName,buttonType:"disconnect",buttonLabel:"Disconnect",buttonVariant:"neutral-secondary",...g.isAuth?{description:this.isSmartAccount(b)?"Smart Account":"EOA Account"}:{}}]}getBitcoinProfileContent(a,b){let c=a.length>1,d=this.getPlainAddress();return a.map(a=>{let e=bj.f.isLowerCaseMatch(a.address,d),f="PAYMENT";return"ordinal"===a.type&&(f="ORDINALS"),{address:a.address,tagLabel:bj.f.isLowerCaseMatch(a.address,b)?"Active":void 0,tagVariant:bj.f.isLowerCaseMatch(a.address,b)?"success":void 0,enableButton:!0,...c?{label:f,alignItems:"flex-end",buttonType:e?"disconnect":"switch",buttonLabel:e?"Disconnect":"Switch",buttonVariant:e?"neutral-secondary":"accent-secondary"}:{alignItems:"center",buttonType:"disconnect",buttonLabel:"Disconnect",buttonVariant:"neutral-secondary"}}})}removeScrollListener(){let a=this.shadowRoot?.querySelector(".wallet-list");a&&a.removeEventListener("scroll",()=>this.handleConnectListScroll())}handleConnectListScroll(){let a=this.shadowRoot?.querySelector(".wallet-list");a&&this.updateScrollOpacity(a)}isMultiWalletEnabled(){return!!this.remoteFeatures?.multiWallet}updateScrollOpacity(a){a.style.setProperty("--connect-scroll--top-opacity",ba.f.interpolate([0,50],br,a.scrollTop).toString()),a.style.setProperty("--connect-scroll--bottom-opacity",ba.f.interpolate([0,50],br,a.scrollHeight-a.scrollTop-a.offsetHeight).toString())}onConnectionsChange(){if(this.isMultiWalletEnabled()&&this.namespace){let{connections:a}=a9.f.getConnectionsData(this.namespace);0===a.length&&ac.f.reset("ProfileWallets")}this.requestUpdate()}};bv.styles=bl,bm([(0,e.f)()],bv.prototype,"currentTab",void 0),bm([(0,e.f)()],bv.prototype,"namespace",void 0),bm([(0,e.f)()],bv.prototype,"namespaces",void 0),bm([(0,e.f)()],bv.prototype,"caipAddress",void 0),bm([(0,e.f)()],bv.prototype,"profileName",void 0),bm([(0,e.f)()],bv.prototype,"activeConnectorIds",void 0),bm([(0,e.f)()],bv.prototype,"lastSelectedAddress",void 0),bm([(0,e.f)()],bv.prototype,"lastSelectedConnectorId",void 0),bm([(0,e.f)()],bv.prototype,"isSwitching",void 0),bm([(0,e.f)()],bv.prototype,"caipNetwork",void 0),bm([(0,e.f)()],bv.prototype,"user",void 0),bm([(0,e.f)()],bv.prototype,"remoteFeatures",void 0),bv=bm([(0,m.f)("w3m-profile-wallets-view")],bv),a.s(["W3mProfileWalletsView",0,bv],674950);var bw=b,bx=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let by=class extends bw.f{constructor(){super(),this.unsubscribe=[],this.activeCaipNetwork=i.f.state.activeCaipNetwork,this.features=l.f.state.features,this.remoteFeatures=l.f.state.remoteFeatures,this.exchangesLoading=aq.f.state.isLoading,this.exchanges=aq.f.state.exchanges,this.unsubscribe.push(l.f.subscribeKey("features",a=>this.features=a),l.f.subscribeKey("remoteFeatures",a=>this.remoteFeatures=a),i.f.subscribeKey("activeCaipNetwork",a=>{this.activeCaipNetwork=a,this.setDefaultPaymentAsset()}),aq.f.subscribeKey("isLoading",a=>this.exchangesLoading=a),aq.f.subscribeKey("exchanges",a=>this.exchanges=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}async firstUpdated(){aq.f.isPayWithExchangeSupported()&&(await this.setDefaultPaymentAsset(),await aq.f.fetchExchanges())}render(){return c.c`
      <wui-flex flexDirection="column" .padding=${["1","3","3","3"]} gap="2">
        ${this.onrampTemplate()} ${this.receiveTemplate()} ${this.depositFromExchangeTemplate()}
      </wui-flex>
    `}async setDefaultPaymentAsset(){if(!this.activeCaipNetwork)return;let a=await aq.f.getAssetsForNetwork(this.activeCaipNetwork.caipNetworkId),b=a.find(a=>"USDC"===a.metadata.symbol)||a[0];b&&aq.f.setPaymentAsset(b)}onrampTemplate(){if(!this.activeCaipNetwork)return null;let a=this.remoteFeatures?.onramp,b=ab.W.ONRAMP_SUPPORTED_CHAIN_NAMESPACES.includes(this.activeCaipNetwork.chainNamespace);return a&&b?c.c`
      <wui-list-item
        @click=${this.onBuyCrypto.bind(this)}
        icon="card"
        data-testid="wallet-features-onramp-button"
      >
        <wui-text variant="lg-regular" color="primary">Buy crypto</wui-text>
      </wui-list-item>
    `:null}depositFromExchangeTemplate(){return this.activeCaipNetwork&&aq.f.isPayWithExchangeSupported()?c.c`
      <wui-list-item
        @click=${this.onDepositFromExchange.bind(this)}
        icon="arrowBottomCircle"
        data-testid="wallet-features-deposit-from-exchange-button"
        ?loading=${this.exchangesLoading}
        ?disabled=${this.exchangesLoading||!this.exchanges.length}
      >
        <wui-text variant="lg-regular" color="primary">Deposit from exchange</wui-text>
      </wui-list-item>
    `:null}receiveTemplate(){return this.features?.receive?c.c`
      <wui-list-item
        @click=${this.onReceive.bind(this)}
        icon="qrCode"
        data-testid="wallet-features-receive-button"
      >
        <wui-text variant="lg-regular" color="primary">Receive funds</wui-text>
      </wui-list-item>
    `:null}onBuyCrypto(){ac.f.push("OnRampProviders")}onReceive(){ac.f.push("WalletReceive")}onDepositFromExchange(){aq.f.reset(),ac.f.push("PayWithExchange",{redirectView:ac.f.state.data?.redirectView})}};bx([(0,e.f)()],by.prototype,"activeCaipNetwork",void 0),bx([(0,e.f)()],by.prototype,"features",void 0),bx([(0,e.f)()],by.prototype,"remoteFeatures",void 0),bx([(0,e.f)()],by.prototype,"exchangesLoading",void 0),bx([(0,e.f)()],by.prototype,"exchanges",void 0),by=bx([(0,m.f)("w3m-fund-wallet-view")],by),a.s(["W3mFundWalletView",0,by],107337);var bz=b,bA=b,bB=b;a.i(684326);var bC=a.i(765090);let bD=q.m`
  :host {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  label {
    position: relative;
    display: inline-block;
    user-select: none;
    transition:
      background-color ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      color ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]},
      border ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]},
      box-shadow ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      width ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]},
      height ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]},
      transform ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      opacity ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color, color, border, box-shadow, width, height, transform, opacity;
  }

  input {
    width: 0;
    height: 0;
    opacity: 0;
  }

  span {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: ${({colors:a})=>a.neutrals300};
    border-radius: ${({borderRadius:a})=>a.round};
    border: 1px solid transparent;
    will-change: border;
    transition:
      background-color ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      color ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]},
      border ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]},
      box-shadow ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      width ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]},
      height ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]},
      transform ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      opacity ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color, color, border, box-shadow, width, height, transform, opacity;
  }

  span:before {
    content: '';
    position: absolute;
    background-color: ${({colors:a})=>a.white};
    border-radius: 50%;
  }

  /* -- Sizes --------------------------------------------------------- */
  label[data-size='lg'] {
    width: 48px;
    height: 32px;
  }

  label[data-size='md'] {
    width: 40px;
    height: 28px;
  }

  label[data-size='sm'] {
    width: 32px;
    height: 22px;
  }

  label[data-size='lg'] > span:before {
    height: 24px;
    width: 24px;
    left: 4px;
    top: 3px;
  }

  label[data-size='md'] > span:before {
    height: 20px;
    width: 20px;
    left: 4px;
    top: 3px;
  }

  label[data-size='sm'] > span:before {
    height: 16px;
    width: 16px;
    left: 3px;
    top: 2px;
  }

  /* -- Focus states --------------------------------------------------- */
  input:focus-visible:not(:checked) + span,
  input:focus:not(:checked) + span {
    border: 1px solid ${({tokens:a})=>a.core.iconAccentPrimary};
    background-color: ${({tokens:a})=>a.theme.textTertiary};
    box-shadow: 0px 0px 0px 4px rgba(9, 136, 240, 0.2);
  }

  input:focus-visible:checked + span,
  input:focus:checked + span {
    border: 1px solid ${({tokens:a})=>a.core.iconAccentPrimary};
    box-shadow: 0px 0px 0px 4px rgba(9, 136, 240, 0.2);
  }

  /* -- Checked states --------------------------------------------------- */
  input:checked + span {
    background-color: ${({tokens:a})=>a.core.iconAccentPrimary};
  }

  label[data-size='lg'] > input:checked + span:before {
    transform: translateX(calc(100% - 9px));
  }

  label[data-size='md'] > input:checked + span:before {
    transform: translateX(calc(100% - 9px));
  }

  label[data-size='sm'] > input:checked + span:before {
    transform: translateX(calc(100% - 7px));
  }

  /* -- Hover states ------------------------------------------------------- */
  label:hover > input:not(:checked):not(:disabled) + span {
    background-color: ${({colors:a})=>a.neutrals400};
  }

  label:hover > input:checked:not(:disabled) + span {
    background-color: ${({colors:a})=>a.accent080};
  }

  /* -- Disabled state --------------------------------------------------- */
  label:has(input:disabled) {
    pointer-events: none;
    user-select: none;
  }

  input:not(:checked):disabled + span {
    background-color: ${({colors:a})=>a.neutrals700};
  }

  input:checked:disabled + span {
    background-color: ${({colors:a})=>a.neutrals700};
  }

  input:not(:checked):disabled + span::before {
    background-color: ${({colors:a})=>a.neutrals400};
  }

  input:checked:disabled + span::before {
    background-color: ${({tokens:a})=>a.theme.textTertiary};
  }
`;var bE=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let bF=class extends bB.f{constructor(){super(...arguments),this.inputElementRef=(0,bC.J)(),this.checked=!1,this.disabled=!1,this.size="md"}render(){return c.c`
      <label data-size=${this.size}>
        <input
          ${(0,bC.C)(this.inputElementRef)}
          type="checkbox"
          ?checked=${this.checked}
          ?disabled=${this.disabled}
          @change=${this.dispatchChangeEvent.bind(this)}
        />
        <span></span>
      </label>
    `}dispatchChangeEvent(){this.dispatchEvent(new CustomEvent("switchChange",{detail:this.inputElementRef.value?.checked,bubbles:!0,composed:!0}))}};bF.styles=[o.e,o.j,bD],bE([(0,d.f)({type:Boolean})],bF.prototype,"checked",void 0),bE([(0,d.f)({type:Boolean})],bF.prototype,"disabled",void 0),bE([(0,d.f)()],bF.prototype,"size",void 0),bF=bE([(0,m.f)("wui-toggle")],bF);let bG=q.m`
  :host {
    height: auto;
  }

  :host > wui-flex {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    column-gap: ${({spacing:a})=>a["2"]};
    padding: ${({spacing:a})=>a["2"]} ${({spacing:a})=>a["3"]};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a["4"]};
    box-shadow: inset 0 0 0 1px ${({tokens:a})=>a.theme.foregroundPrimary};
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color;
    cursor: pointer;
  }

  wui-switch {
    pointer-events: none;
  }
`;var bH=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let bI=class extends bA.f{constructor(){super(...arguments),this.checked=!1}render(){return c.c`
      <wui-flex>
        <wui-icon size="xl" name="walletConnectBrown"></wui-icon>
        <wui-toggle
          ?checked=${this.checked}
          size="sm"
          @switchChange=${this.handleToggleChange.bind(this)}
        ></wui-toggle>
      </wui-flex>
    `}handleToggleChange(a){a.stopPropagation(),this.checked=a.detail,this.dispatchSwitchEvent()}dispatchSwitchEvent(){this.dispatchEvent(new CustomEvent("certifiedSwitchChange",{detail:this.checked,bubbles:!0,composed:!0}))}};bI.styles=[o.e,o.j,bG],bH([(0,d.f)({type:Boolean})],bI.prototype,"checked",void 0),bI=bH([(0,m.f)("wui-certified-switch")],bI);var bJ=b;a.i(835902);let bK=q.m`
  :host {
    position: relative;
    display: inline-block;
    width: 100%;
  }

  wui-icon {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    right: ${({spacing:a})=>a[3]};
    color: ${({tokens:a})=>a.theme.iconDefault};
    cursor: pointer;
    padding: ${({spacing:a})=>a[2]};
    background-color: transparent;
    border-radius: ${({borderRadius:a})=>a[4]};
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
  }

  @media (hover: hover) {
    wui-icon:hover {
      background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    }
  }
`;var bL=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let bM=class extends bJ.f{constructor(){super(...arguments),this.inputComponentRef=(0,bC.J)(),this.inputValue=""}render(){return c.c`
      <wui-input-text
        ${(0,bC.C)(this.inputComponentRef)}
        placeholder="Search wallet"
        icon="search"
        type="search"
        enterKeyHint="search"
        size="sm"
        @inputChange=${this.onInputChange}
      >
        ${this.inputValue?c.c`<wui-icon
              @click=${this.clearValue}
              color="inherit"
              size="sm"
              name="close"
            ></wui-icon>`:null}
      </wui-input-text>
    `}onInputChange(a){this.inputValue=a.detail||""}clearValue(){let a=this.inputComponentRef.value,b=a?.inputElementRef.value;b&&(b.value="",this.inputValue="",b.focus(),b.dispatchEvent(new Event("input")))}};bM.styles=[o.e,bK],bL([(0,d.f)()],bM.prototype,"inputValue",void 0),bM=bL([(0,m.f)("wui-search-bar")],bM);var bN=b,bO=a.i(886259),bP=a.i(197730),bQ=b,bR=a.i(252157);a.i(864576);let bS=q.m`
  :host {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    height: 104px;
    width: 104px;
    row-gap: ${({spacing:a})=>a[2]};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[5]};
    position: relative;
  }

  wui-shimmer[data-type='network'] {
    border: none;
    -webkit-clip-path: var(--apkt-path-network);
    clip-path: var(--apkt-path-network);
  }

  svg {
    position: absolute;
    width: 48px;
    height: 54px;
    z-index: 1;
  }

  svg > path {
    stroke: ${({tokens:a})=>a.theme.foregroundSecondary};
    stroke-width: 1px;
  }

  @media (max-width: 350px) {
    :host {
      width: 100%;
    }
  }
`;var bT=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let bU=class extends bQ.f{constructor(){super(...arguments),this.type="wallet"}render(){return c.c`
      ${this.shimmerTemplate()}
      <wui-shimmer width="80px" height="20px"></wui-shimmer>
    `}shimmerTemplate(){return"network"===this.type?c.c` <wui-shimmer data-type=${this.type} width="48px" height="54px"></wui-shimmer>
        ${bR.f}`:c.c`<wui-shimmer width="56px" height="56px"></wui-shimmer>`}};bU.styles=[o.e,o.j,bS],bT([(0,d.f)()],bU.prototype,"type",void 0),bU=bT([(0,m.f)("wui-card-select-loader")],bU);var bV=b;let bW=z.m`
  :host {
    display: grid;
    width: inherit;
    height: inherit;
  }
`;var bX=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let bY=class extends bV.f{render(){return this.style.cssText=`
      grid-template-rows: ${this.gridTemplateRows};
      grid-template-columns: ${this.gridTemplateColumns};
      justify-items: ${this.justifyItems};
      align-items: ${this.alignItems};
      justify-content: ${this.justifyContent};
      align-content: ${this.alignContent};
      column-gap: ${this.columnGap&&`var(--apkt-spacing-${this.columnGap})`};
      row-gap: ${this.rowGap&&`var(--apkt-spacing-${this.rowGap})`};
      gap: ${this.gap&&`var(--apkt-spacing-${this.gap})`};
      padding-top: ${this.padding&&p.f.getSpacingStyles(this.padding,0)};
      padding-right: ${this.padding&&p.f.getSpacingStyles(this.padding,1)};
      padding-bottom: ${this.padding&&p.f.getSpacingStyles(this.padding,2)};
      padding-left: ${this.padding&&p.f.getSpacingStyles(this.padding,3)};
      margin-top: ${this.margin&&p.f.getSpacingStyles(this.margin,0)};
      margin-right: ${this.margin&&p.f.getSpacingStyles(this.margin,1)};
      margin-bottom: ${this.margin&&p.f.getSpacingStyles(this.margin,2)};
      margin-left: ${this.margin&&p.f.getSpacingStyles(this.margin,3)};
    `,c.c`<slot></slot>`}};bY.styles=[o.e,bW],bX([(0,d.f)()],bY.prototype,"gridTemplateRows",void 0),bX([(0,d.f)()],bY.prototype,"gridTemplateColumns",void 0),bX([(0,d.f)()],bY.prototype,"justifyItems",void 0),bX([(0,d.f)()],bY.prototype,"alignItems",void 0),bX([(0,d.f)()],bY.prototype,"justifyContent",void 0),bX([(0,d.f)()],bY.prototype,"alignContent",void 0),bX([(0,d.f)()],bY.prototype,"columnGap",void 0),bX([(0,d.f)()],bY.prototype,"rowGap",void 0),bX([(0,d.f)()],bY.prototype,"gap",void 0),bX([(0,d.f)()],bY.prototype,"padding",void 0),bX([(0,d.f)()],bY.prototype,"margin",void 0),bY=bX([(0,m.f)("wui-grid")],bY);var bZ=b;a.i(780313),a.i(956303);let b$=q.m`
  button {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    width: 104px;
    row-gap: ${({spacing:a})=>a["2"]};
    padding: ${({spacing:a})=>a["3"]} ${({spacing:a})=>a["0"]};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: clamp(0px, ${({borderRadius:a})=>a["4"]}, 20px);
    transition:
      color ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-1"]},
      background-color ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-1"]},
      border-radius ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-1"]};
    will-change: background-color, color, border-radius;
    outline: none;
    border: none;
  }

  button > wui-flex > wui-text {
    color: ${({tokens:a})=>a.theme.textPrimary};
    max-width: 86px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    justify-content: center;
  }

  button > wui-flex > wui-text.certified {
    max-width: 66px;
  }

  @media (hover: hover) and (pointer: fine) {
    button:hover:enabled {
      background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    }
  }

  button:disabled > wui-flex > wui-text {
    color: ${({tokens:a})=>a.core.glass010};
  }

  [data-selected='true'] {
    background-color: ${({colors:a})=>a.accent020};
  }

  @media (hover: hover) and (pointer: fine) {
    [data-selected='true']:hover:enabled {
      background-color: ${({colors:a})=>a.accent010};
    }
  }

  [data-selected='true']:active:enabled {
    background-color: ${({colors:a})=>a.accent010};
  }

  @media (max-width: 350px) {
    button {
      width: 100%;
    }
  }
`;var b_=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let b0=class extends bZ.f{constructor(){super(),this.observer=new IntersectionObserver(()=>void 0),this.visible=!1,this.imageSrc=void 0,this.imageLoading=!1,this.isImpressed=!1,this.explorerId="",this.walletQuery="",this.certified=!1,this.displayIndex=0,this.wallet=void 0,this.observer=new IntersectionObserver(a=>{a.forEach(a=>{a.isIntersecting?(this.visible=!0,this.fetchImageSrc(),this.sendImpressionEvent()):this.visible=!1})},{threshold:.01})}firstUpdated(){this.observer.observe(this)}disconnectedCallback(){this.observer.disconnect()}render(){let a=this.wallet?.badge_type==="certified";return c.c`
      <button>
        ${this.imageTemplate()}
        <wui-flex flexDirection="row" alignItems="center" justifyContent="center" gap="1">
          <wui-text
            variant="md-regular"
            color="inherit"
            class=${(0,f.f)(a?"certified":void 0)}
            >${this.wallet?.name}</wui-text
          >
          ${a?c.c`<wui-icon size="sm" name="walletConnectBrown"></wui-icon>`:null}
        </wui-flex>
      </button>
    `}imageTemplate(){return(this.visible||this.imageSrc)&&!this.imageLoading?c.c`
      <wui-wallet-image
        size="lg"
        imageSrc=${(0,f.f)(this.imageSrc)}
        name=${(0,f.f)(this.wallet?.name)}
        .installed=${this.wallet?.installed??!1}
        badgeSize="sm"
      >
      </wui-wallet-image>
    `:this.shimmerTemplate()}shimmerTemplate(){return c.c`<wui-shimmer width="56px" height="56px"></wui-shimmer>`}async fetchImageSrc(){!this.wallet||(this.imageSrc=h.f.getWalletImage(this.wallet),this.imageSrc||(this.imageLoading=!0,this.imageSrc=await h.f.fetchWalletImage(this.wallet.image_id),this.imageLoading=!1))}sendImpressionEvent(){this.wallet&&!this.isImpressed&&(this.isImpressed=!0,P.f.sendWalletImpressionEvent({name:this.wallet.name,walletRank:this.wallet.order,explorerId:this.explorerId,view:ac.f.state.view,query:this.walletQuery,certified:this.certified,displayIndex:this.displayIndex}))}};b0.styles=b$,b_([(0,e.f)()],b0.prototype,"visible",void 0),b_([(0,e.f)()],b0.prototype,"imageSrc",void 0),b_([(0,e.f)()],b0.prototype,"imageLoading",void 0),b_([(0,e.f)()],b0.prototype,"isImpressed",void 0),b_([(0,d.f)()],b0.prototype,"explorerId",void 0),b_([(0,d.f)()],b0.prototype,"walletQuery",void 0),b_([(0,d.f)()],b0.prototype,"certified",void 0),b_([(0,d.f)()],b0.prototype,"displayIndex",void 0),b_([(0,d.f)({type:Object})],b0.prototype,"wallet",void 0),b0=b_([(0,m.f)("w3m-all-wallets-list-item")],b0);let b1=q.m`
  wui-grid {
    max-height: clamp(360px, 400px, 80vh);
    overflow: scroll;
    scrollbar-width: none;
    grid-auto-rows: min-content;
    grid-template-columns: repeat(auto-fill, 104px);
  }

  :host([data-mobile-fullscreen='true']) wui-grid {
    max-height: none;
  }

  @media (max-width: 350px) {
    wui-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  wui-grid[data-scroll='false'] {
    overflow: hidden;
  }

  wui-grid::-webkit-scrollbar {
    display: none;
  }

  w3m-all-wallets-list-item {
    opacity: 0;
    animation-duration: ${({durations:a})=>a.xl};
    animation-timing-function: ${({easings:a})=>a["ease-inout-power-2"]};
    animation-name: fade-in;
    animation-fill-mode: forwards;
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  wui-loading-spinner {
    padding-top: ${({spacing:a})=>a["4"]};
    padding-bottom: ${({spacing:a})=>a["4"]};
    justify-content: center;
    grid-column: 1 / span 4;
  }
`;var b2=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let b3="local-paginator",b4=class extends bN.f{constructor(){super(),this.unsubscribe=[],this.paginationObserver=void 0,this.loading=!bO.f.state.wallets.length,this.wallets=bO.f.state.wallets,this.mobileFullScreen=l.f.state.enableMobileFullScreen,this.unsubscribe.push(bO.f.subscribeKey("wallets",a=>this.wallets=a))}firstUpdated(){this.mobileFullScreen&&this.setAttribute("data-mobile-fullscreen","true"),this.initialFetch(),this.createPaginationObserver()}disconnectedCallback(){this.unsubscribe.forEach(a=>a()),this.paginationObserver?.disconnect()}render(){return c.c`
      <wui-grid
        data-scroll=${!this.loading}
        .padding=${["0","3","3","3"]}
        gap="2"
        justifyContent="space-between"
      >
        ${this.loading?this.shimmerTemplate(16):this.walletsTemplate()}
        ${this.paginationLoaderTemplate()}
      </wui-grid>
    `}async initialFetch(){this.loading=!0;let a=this.shadowRoot?.querySelector("wui-grid");a&&(await bO.f.fetchWalletsByPage({page:1}),await a.animate([{opacity:1},{opacity:0}],{duration:200,fill:"forwards",easing:"ease"}).finished,this.loading=!1,a.animate([{opacity:0},{opacity:1}],{duration:200,fill:"forwards",easing:"ease"}))}shimmerTemplate(a,b){return[...Array(a)].map(()=>c.c`
        <wui-card-select-loader type="wallet" id=${(0,f.f)(b)}></wui-card-select-loader>
      `)}walletsTemplate(){return bP.f.getWalletConnectWallets(this.wallets).map((a,b)=>c.c`
        <w3m-all-wallets-list-item
          data-testid="wallet-search-item-${a.id}"
          @click=${()=>this.onConnectWallet(a)}
          .wallet=${a}
          explorerId=${a.id}
          certified=${"certified"===this.badge}
          displayIndex=${b}
        ></w3m-all-wallets-list-item>
      `)}paginationLoaderTemplate(){let{wallets:a,recommended:b,featured:c,count:d,mobileFilteredOutWalletsLength:e}=bO.f.state,f=window.innerWidth<352?3:4,g=a.length+b.length,h=Math.ceil(g/f)*f-g+f;return(h-=a.length?c.length%f:0,0===d&&c.length>0)?null:0===d||[...c,...a,...b].length<d-(e??0)?this.shimmerTemplate(h,b3):null}createPaginationObserver(){let a=this.shadowRoot?.querySelector(`#${b3}`);a&&(this.paginationObserver=new IntersectionObserver(([a])=>{if(a?.isIntersecting&&!this.loading){let{page:a,count:b,wallets:c}=bO.f.state;c.length<b&&bO.f.fetchWalletsByPage({page:a+1})}}),this.paginationObserver.observe(a))}onConnectWallet(a){aa.f.selectWalletConnector(a)}};b4.styles=b1,b2([(0,e.f)()],b4.prototype,"loading",void 0),b2([(0,e.f)()],b4.prototype,"wallets",void 0),b2([(0,e.f)()],b4.prototype,"badge",void 0),b2([(0,e.f)()],b4.prototype,"mobileFullScreen",void 0),b4=b2([(0,m.f)("w3m-all-wallets-list")],b4);var b5=b;a.i(421147);let b6=z.m`
  wui-grid,
  wui-loading-spinner,
  wui-flex {
    height: 360px;
  }

  wui-grid {
    overflow: scroll;
    scrollbar-width: none;
    grid-auto-rows: min-content;
    grid-template-columns: repeat(auto-fill, 104px);
  }

  :host([data-mobile-fullscreen='true']) wui-grid {
    max-height: none;
    height: auto;
  }

  wui-grid[data-scroll='false'] {
    overflow: hidden;
  }

  wui-grid::-webkit-scrollbar {
    display: none;
  }

  wui-loading-spinner {
    justify-content: center;
    align-items: center;
  }

  @media (max-width: 350px) {
    wui-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
`;var b7=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let b8=class extends b5.f{constructor(){super(...arguments),this.prevQuery="",this.prevBadge=void 0,this.loading=!0,this.mobileFullScreen=l.f.state.enableMobileFullScreen,this.query=""}render(){return this.mobileFullScreen&&this.setAttribute("data-mobile-fullscreen","true"),this.onSearch(),this.loading?c.c`<wui-loading-spinner color="accent-primary"></wui-loading-spinner>`:this.walletsTemplate()}async onSearch(){(this.query.trim()!==this.prevQuery.trim()||this.badge!==this.prevBadge)&&(this.prevQuery=this.query,this.prevBadge=this.badge,this.loading=!0,await bO.f.searchWallet({search:this.query,badge:this.badge}),this.loading=!1)}walletsTemplate(){let{search:a}=bO.f.state,b=bP.f.markWalletsAsInstalled(a),d=bP.f.filterWalletsByWcSupport(b);return d.length?c.c`
      <wui-grid
        data-testid="wallet-list"
        .padding=${["0","3","3","3"]}
        rowGap="4"
        columngap="2"
        justifyContent="space-between"
      >
        ${d.map((a,b)=>c.c`
            <w3m-all-wallets-list-item
              @click=${()=>this.onConnectWallet(a)}
              .wallet=${a}
              data-testid="wallet-search-item-${a.id}"
              explorerId=${a.id}
              certified=${"certified"===this.badge}
              walletQuery=${this.query}
              displayIndex=${b}
            ></w3m-all-wallets-list-item>
          `)}
      </wui-grid>
    `:c.c`
        <wui-flex
          data-testid="no-wallet-found"
          justifyContent="center"
          alignItems="center"
          gap="3"
          flexDirection="column"
        >
          <wui-icon-box size="lg" color="default" icon="wallet"></wui-icon-box>
          <wui-text data-testid="no-wallet-found-text" color="secondary" variant="md-medium">
            No Wallet found
          </wui-text>
        </wui-flex>
      `}onConnectWallet(a){aa.f.selectWalletConnector(a)}};b8.styles=b6,b7([(0,e.f)()],b8.prototype,"loading",void 0),b7([(0,e.f)()],b8.prototype,"mobileFullScreen",void 0),b7([(0,d.f)()],b8.prototype,"query",void 0),b7([(0,d.f)()],b8.prototype,"badge",void 0),b8=b7([(0,m.f)("w3m-all-wallets-search")],b8);var b9=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let ca=class extends bz.f{constructor(){super(...arguments),this.search="",this.badge=void 0,this.onDebouncedSearch=j.f.debounce(a=>{this.search=a})}render(){let a=this.search.length>=2;return c.c`
      <wui-flex .padding=${["1","3","3","3"]} gap="2" alignItems="center">
        <wui-search-bar @inputChange=${this.onInputChange.bind(this)}></wui-search-bar>
        <wui-certified-switch
          ?checked=${"certified"===this.badge}
          @certifiedSwitchChange=${this.onCertifiedSwitchChange.bind(this)}
          data-testid="wui-certified-switch"
        ></wui-certified-switch>
        ${this.qrButtonTemplate()}
      </wui-flex>
      ${a||this.badge?c.c`<w3m-all-wallets-search
            query=${this.search}
            .badge=${this.badge}
          ></w3m-all-wallets-search>`:c.c`<w3m-all-wallets-list .badge=${this.badge}></w3m-all-wallets-list>`}
    `}onInputChange(a){this.onDebouncedSearch(a.detail)}onCertifiedSwitchChange(a){a.detail?(this.badge="certified",ad.f.showSvg("Only WalletConnect certified",{icon:"walletConnectBrown",iconColor:"accent-100"})):this.badge=void 0}qrButtonTemplate(){return j.f.isMobile()?c.c`
        <wui-icon-box
          size="xl"
          iconSize="xl"
          color="accent-primary"
          icon="qrCode"
          border
          borderColor="wui-accent-glass-010"
          @click=${this.onWalletConnectQr.bind(this)}
        ></wui-icon-box>
      `:null}onWalletConnectQr(){ac.f.push("ConnectingWalletConnect")}};b9([(0,e.f)()],ca.prototype,"search",void 0),b9([(0,e.f)()],ca.prototype,"badge",void 0),ca=b9([(0,m.f)("w3m-all-wallets-view")],ca),a.s(["W3mAllWalletsView",0,ca],210149);var cb=b,cc=a.i(455587),cd=b;let ce=q.m`
  button {
    display: flex;
    gap: ${({spacing:a})=>a[1]};
    padding: ${({spacing:a})=>a[4]};
    width: 100%;
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[4]};
    justify-content: center;
    align-items: center;
  }

  :host([data-size='sm']) button {
    padding: ${({spacing:a})=>a[2]};
    border-radius: ${({borderRadius:a})=>a[2]};
  }

  :host([data-size='md']) button {
    padding: ${({spacing:a})=>a[3]};
    border-radius: ${({borderRadius:a})=>a[3]};
  }

  button:hover {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  button:disabled {
    opacity: 0.5;
  }
`;var cf=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let cg=class extends cd.f{constructor(){super(...arguments),this.text="",this.disabled=!1,this.size="lg",this.icon="copy",this.tabIdx=void 0}render(){this.dataset.size=this.size;let a=`${this.size}-regular`;return c.c`
      <button ?disabled=${this.disabled} tabindex=${(0,f.f)(this.tabIdx)}>
        <wui-icon name=${this.icon} size=${this.size} color="default"></wui-icon>
        <wui-text align="center" variant=${a} color="primary">${this.text}</wui-text>
      </button>
    `}};cg.styles=[o.e,o.j,ce],cf([(0,d.f)()],cg.prototype,"text",void 0),cf([(0,d.f)({type:Boolean})],cg.prototype,"disabled",void 0),cf([(0,d.f)()],cg.prototype,"size",void 0),cf([(0,d.f)()],cg.prototype,"icon",void 0),cf([(0,d.f)()],cg.prototype,"tabIdx",void 0),cg=cf([(0,m.f)("wui-list-button")],cg),a.i(803596);var ch=a.i(16555),ci=b,cj=a.i(851887);a.i(39299);var ck=a.i(535568);let cl=q.m`
  wui-separator {
    margin: ${({spacing:a})=>a["3"]} calc(${({spacing:a})=>a["3"]} * -1);
    width: calc(100% + ${({spacing:a})=>a["3"]} * 2);
  }

  wui-email-input {
    width: 100%;
  }

  form {
    width: 100%;
    display: block;
    position: relative;
  }

  wui-icon-link,
  wui-loading-spinner {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
  }

  wui-icon-link {
    right: ${({spacing:a})=>a["2"]};
  }

  wui-loading-spinner {
    right: ${({spacing:a})=>a["3"]};
  }

  wui-text {
    margin: ${({spacing:a})=>a["2"]} ${({spacing:a})=>a["3"]}
      ${({spacing:a})=>a["0"]} ${({spacing:a})=>a["3"]};
  }
`;var cm=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let cn=class extends ci.f{constructor(){super(),this.unsubscribe=[],this.formRef=(0,bC.J)(),this.email="",this.loading=!1,this.error="",this.remoteFeatures=l.f.state.remoteFeatures,this.hasExceededUsageLimit=bO.f.state.plan.hasExceededUsageLimit,this.unsubscribe.push(l.f.subscribeKey("remoteFeatures",a=>{this.remoteFeatures=a}),bO.f.subscribeKey("plan",a=>this.hasExceededUsageLimit=a.hasExceededUsageLimit))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}firstUpdated(){this.formRef.value?.addEventListener("keydown",a=>{"Enter"===a.key&&this.onSubmitEmail(a)})}render(){let a=_.f.hasAnyConnection($.f.CONNECTOR_ID.AUTH);return c.c`
      <form ${(0,bC.C)(this.formRef)} @submit=${this.onSubmitEmail.bind(this)}>
        <wui-email-input
          @focus=${this.onFocusEvent.bind(this)}
          .disabled=${this.loading}
          @inputChange=${this.onEmailInputChange.bind(this)}
          tabIdx=${(0,f.f)(this.tabIdx)}
          ?disabled=${a||this.hasExceededUsageLimit}
        >
        </wui-email-input>

        ${this.submitButtonTemplate()}${this.loadingTemplate()}
        <input type="submit" hidden />
      </form>
      ${this.templateError()}
    `}submitButtonTemplate(){return!this.loading&&this.email.length>3?c.c`
          <wui-icon-link
            size="lg"
            icon="chevronRight"
            iconcolor="accent-100"
            @click=${this.onSubmitEmail.bind(this)}
          >
          </wui-icon-link>
        `:null}loadingTemplate(){return this.loading?c.c`<wui-loading-spinner size="md" color="accent-primary"></wui-loading-spinner>`:null}templateError(){return this.error?c.c`<wui-text variant="sm-medium" color="error">${this.error}</wui-text>`:null}onEmailInputChange(a){this.email=a.detail.trim(),this.error=""}async onSubmitEmail(a){if(!aR.f.isValidEmail(this.email))return void cj.f.open({displayMessage:ck.f.ALERT_WARNINGS.INVALID_EMAIL.displayMessage},"warning");if(!$.f.AUTH_CONNECTOR_SUPPORTED_CHAINS.find(a=>a===i.f.state.activeChain)){let a=i.f.getFirstCaipNetworkSupportsAuthConnector();if(a)return void ac.f.push("SwitchNetwork",{network:a})}try{if(this.loading)return;this.loading=!0,a.preventDefault();let b=aa.f.getAuthConnector();if(!b)throw Error("w3m-email-login-widget: Auth connector not found");let{action:c}=await b.provider.connectEmail({email:this.email});if(P.f.sendEvent({type:"track",event:"EMAIL_SUBMITTED"}),"VERIFY_OTP"===c)P.f.sendEvent({type:"track",event:"EMAIL_VERIFICATION_CODE_SENT"}),ac.f.push("EmailVerifyOtp",{email:this.email});else if("VERIFY_DEVICE"===c)ac.f.push("EmailVerifyDevice",{email:this.email});else if("CONNECT"===c){let a=this.remoteFeatures?.multiWallet;await _.f.connectExternal(b,i.f.state.activeChain),a?(ac.f.replace("ProfileWallets"),ad.f.showSuccess("New Wallet Added")):ac.f.replace("Account")}}catch(b){let a=j.f.parseError(b);a?.includes("Invalid email")?this.error="Invalid email. Try again.":ad.f.showError(b)}finally{this.loading=!1}}onFocusEvent(){P.f.sendEvent({type:"track",event:"EMAIL_LOGIN_SELECTED"})}};cn.styles=cl,cm([(0,d.f)()],cn.prototype,"tabIdx",void 0),cm([(0,e.f)()],cn.prototype,"email",void 0),cm([(0,e.f)()],cn.prototype,"loading",void 0),cm([(0,e.f)()],cn.prototype,"error",void 0),cm([(0,e.f)()],cn.prototype,"remoteFeatures",void 0),cm([(0,e.f)()],cn.prototype,"hasExceededUsageLimit",void 0),cn=cm([(0,m.f)("w3m-email-login-widget")],cn),a.i(729084);var co=b,cp=a.i(328182);a.i(655934);var cq=b;a.i(496969);let cr=q.m`
  :host {
    display: block;
    width: 100%;
  }

  button {
    width: 100%;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[4]};
  }

  @media (hover: hover) {
    button:hover:enabled {
      background: ${({tokens:a})=>a.theme.foregroundSecondary};
    }
  }

  button:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;var cs=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let ct=class extends cq.f{constructor(){super(...arguments),this.logo="google",this.disabled=!1,this.tabIdx=void 0}render(){return c.c`
      <button ?disabled=${this.disabled} tabindex=${(0,f.f)(this.tabIdx)}>
        <wui-icon size="xxl" name=${this.logo}></wui-icon>
      </button>
    `}};ct.styles=[o.e,o.j,cr],cs([(0,d.f)()],ct.prototype,"logo",void 0),cs([(0,d.f)({type:Boolean})],ct.prototype,"disabled",void 0),cs([(0,d.f)()],ct.prototype,"tabIdx",void 0),ct=cs([(0,m.f)("wui-logo-select")],ct);var cu=a.i(542991);let cv=q.m`
  wui-separator {
    margin: ${({spacing:a})=>a["3"]} calc(${({spacing:a})=>a["3"]} * -1)
      ${({spacing:a})=>a["3"]} calc(${({spacing:a})=>a["3"]} * -1);
    width: calc(100% + ${({spacing:a})=>a["3"]} * 2);
  }
`;var cw=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let cx=class extends co.f{constructor(){super(),this.unsubscribe=[],this.walletGuide="get-started",this.tabIdx=void 0,this.connectors=aa.f.state.connectors,this.remoteFeatures=l.f.state.remoteFeatures,this.authConnector=this.connectors.find(a=>"AUTH"===a.type),this.isPwaLoading=!1,this.hasExceededUsageLimit=bO.f.state.plan.hasExceededUsageLimit,this.unsubscribe.push(aa.f.subscribeKey("connectors",a=>{this.connectors=a,this.authConnector=this.connectors.find(a=>"AUTH"===a.type)}),l.f.subscribeKey("remoteFeatures",a=>this.remoteFeatures=a),bO.f.subscribeKey("plan",a=>this.hasExceededUsageLimit=a.hasExceededUsageLimit))}connectedCallback(){super.connectedCallback(),this.handlePwaFrameLoad()}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`
      <wui-flex
        class="container"
        flexDirection="column"
        gap="2"
        data-testid="w3m-social-login-widget"
      >
        ${this.topViewTemplate()}${this.bottomViewTemplate()}
      </wui-flex>
    `}topViewTemplate(){let a="explore"===this.walletGuide,b=this.remoteFeatures?.socials;return!b&&a?(b=ab.W.DEFAULT_SOCIALS,this.renderTopViewContent(b)):b?this.renderTopViewContent(b):null}renderTopViewContent(a){return 2===a.length?c.c` <wui-flex gap="2">
        ${a.slice(0,2).map(a=>c.c`<wui-logo-select
              data-testid=${`social-selector-${a}`}
              @click=${()=>{this.onSocialClick(a)}}
              logo=${a}
              tabIdx=${(0,f.f)(this.tabIdx)}
              ?disabled=${this.isPwaLoading||this.hasConnection()}
            ></wui-logo-select>`)}
      </wui-flex>`:c.c` <wui-list-button
      data-testid=${`social-selector-${a[0]}`}
      @click=${()=>{this.onSocialClick(a[0])}}
      size="lg"
      icon=${(0,f.f)(a[0])}
      text=${`Continue with ${p.f.capitalize(a[0])}`}
      tabIdx=${(0,f.f)(this.tabIdx)}
      ?disabled=${this.isPwaLoading||this.hasConnection()}
    ></wui-list-button>`}bottomViewTemplate(){let a=this.remoteFeatures?.socials,b="explore"===this.walletGuide;return(this.authConnector&&a&&0!==a.length||!b||(a=ab.W.DEFAULT_SOCIALS),!a||a.length<=2)?null:a&&a.length>6?c.c`<wui-flex gap="2">
        ${a.slice(1,5).map(a=>c.c`<wui-logo-select
              data-testid=${`social-selector-${a}`}
              @click=${()=>{this.onSocialClick(a)}}
              logo=${a}
              tabIdx=${(0,f.f)(this.tabIdx)}
              ?focusable=${void 0!==this.tabIdx&&this.tabIdx>=0}
              ?disabled=${this.isPwaLoading||this.hasConnection()}
            ></wui-logo-select>`)}
        <wui-logo-select
          logo="more"
          tabIdx=${(0,f.f)(this.tabIdx)}
          @click=${this.onMoreSocialsClick.bind(this)}
          ?disabled=${this.isPwaLoading||this.hasConnection()}
          data-testid="social-selector-more"
        ></wui-logo-select>
      </wui-flex>`:a?c.c`<wui-flex gap="2">
      ${a.slice(1,a.length).map(a=>c.c`<wui-logo-select
            data-testid=${`social-selector-${a}`}
            @click=${()=>{this.onSocialClick(a)}}
            logo=${a}
            tabIdx=${(0,f.f)(this.tabIdx)}
            ?focusable=${void 0!==this.tabIdx&&this.tabIdx>=0}
            ?disabled=${this.isPwaLoading||this.hasConnection()}
          ></wui-logo-select>`)}
    </wui-flex>`:null}onMoreSocialsClick(){ac.f.push("ConnectSocials")}async onSocialClick(a){if(this.hasExceededUsageLimit)return void ac.f.push("UsageExceeded");if(!$.f.AUTH_CONNECTOR_SUPPORTED_CHAINS.find(a=>a===i.f.state.activeChain)){let a=i.f.getFirstCaipNetworkSupportsAuthConnector();if(a)return void ac.f.push("SwitchNetwork",{network:a})}a&&await (0,cp.f)(a)}async handlePwaFrameLoad(){if(j.f.isPWA()){this.isPwaLoading=!0;try{this.authConnector?.provider instanceof cu.f&&await this.authConnector.provider.init()}catch(a){cj.f.open({displayMessage:"Error loading embedded wallet in PWA",debugMessage:a.message},"error")}finally{this.isPwaLoading=!1}}}hasConnection(){return _.f.hasAnyConnection($.f.CONNECTOR_ID.AUTH)}};cx.styles=cv,cw([(0,d.f)()],cx.prototype,"walletGuide",void 0),cw([(0,d.f)()],cx.prototype,"tabIdx",void 0),cw([(0,e.f)()],cx.prototype,"connectors",void 0),cw([(0,e.f)()],cx.prototype,"remoteFeatures",void 0),cw([(0,e.f)()],cx.prototype,"authConnector",void 0),cw([(0,e.f)()],cx.prototype,"isPwaLoading",void 0),cw([(0,e.f)()],cx.prototype,"hasExceededUsageLimit",void 0),cx=cw([(0,m.f)("w3m-social-login-widget")],cx);var cy=b,cz=b;a.i(987789);var cA=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let cB=class extends cz.f{constructor(){super(),this.unsubscribe=[],this.tabIdx=void 0,this.connectors=aa.f.state.connectors,this.count=bO.f.state.count,this.filteredCount=bO.f.state.filteredWallets.length,this.isFetchingRecommendedWallets=bO.f.state.isFetchingRecommendedWallets,this.unsubscribe.push(aa.f.subscribeKey("connectors",a=>this.connectors=a),bO.f.subscribeKey("count",a=>this.count=a),bO.f.subscribeKey("filteredWallets",a=>this.filteredCount=a.length),bO.f.subscribeKey("isFetchingRecommendedWallets",a=>this.isFetchingRecommendedWallets=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){let a=this.connectors.find(a=>"walletConnect"===a.id),{allWallets:b}=l.f.state;if(!a||"HIDE"===b||"ONLY_MOBILE"===b&&!j.f.isMobile())return null;let d=bO.f.state.featured.length,e=this.count+d,g=e<10?e:10*Math.floor(e/10),h=this.filteredCount>0?this.filteredCount:g,i=`${h}`;this.filteredCount>0?i=`${this.filteredCount}`:h<e&&(i=`${h}+`);let k=_.f.hasAnyConnection($.f.CONNECTOR_ID.WALLET_CONNECT);return c.c`
      <wui-list-wallet
        name="Search Wallet"
        walletIcon="search"
        showAllWallets
        @click=${this.onAllWallets.bind(this)}
        tagLabel=${i}
        tagVariant="info"
        data-testid="all-wallets"
        tabIdx=${(0,f.f)(this.tabIdx)}
        .loading=${this.isFetchingRecommendedWallets}
        ?disabled=${k}
        size="sm"
      ></wui-list-wallet>
    `}onAllWallets(){P.f.sendEvent({type:"track",event:"CLICK_ALL_WALLETS"}),ac.f.push("AllWallets",{redirectView:ac.f.state.data?.redirectView})}};cA([(0,d.f)()],cB.prototype,"tabIdx",void 0),cA([(0,e.f)()],cB.prototype,"connectors",void 0),cA([(0,e.f)()],cB.prototype,"count",void 0),cA([(0,e.f)()],cB.prototype,"filteredCount",void 0),cA([(0,e.f)()],cB.prototype,"isFetchingRecommendedWallets",void 0),cB=cA([(0,m.f)("w3m-all-wallets-widget")],cB),a.s([],903134);var cC=b;let cD=q.m`
  :host {
    margin-top: ${({spacing:a})=>a["1"]};
  }
  wui-separator {
    margin: ${({spacing:a})=>a["3"]} calc(${({spacing:a})=>a["3"]} * -1)
      ${({spacing:a})=>a["2"]} calc(${({spacing:a})=>a["3"]} * -1);
    width: calc(100% + ${({spacing:a})=>a["3"]} * 2);
  }
`;var cE=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let cF=class extends cC.f{constructor(){super(),this.unsubscribe=[],this.explorerWallets=bO.f.state.explorerWallets,this.connections=_.f.state.connections,this.connectorImages=g.f.state.connectorImages,this.loadingTelegram=!1,this.unsubscribe.push(_.f.subscribeKey("connections",a=>this.connections=a),g.f.subscribeKey("connectorImages",a=>this.connectorImages=a),bO.f.subscribeKey("explorerFilteredWallets",a=>{this.explorerWallets=a?.length?a:bO.f.state.explorerWallets}),bO.f.subscribeKey("explorerWallets",a=>{this.explorerWallets?.length||(this.explorerWallets=a)})),j.f.isTelegram()&&j.f.isIos()&&(this.loadingTelegram=!_.f.state.wcUri,this.unsubscribe.push(_.f.subscribeKey("wcUri",a=>this.loadingTelegram=!a)))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`
      <wui-flex flexDirection="column" gap="2"> ${this.connectorListTemplate()} </wui-flex>
    `}connectorListTemplate(){return aH.f.connectorList().map((a,b)=>"connector"===a.kind?this.renderConnector(a,b):this.renderWallet(a,b))}getConnectorNamespaces(a){return"walletConnect"===a.subtype?[]:"multiChain"===a.subtype?a.connector.connectors?.map(a=>a.chain)||[]:[a.connector.chain]}renderConnector(a,b){let d,e,g=a.connector,i=h.f.getConnectorImage(g)||this.connectorImages[g?.imageId??""],j=(this.connections.get(g.chain)??[]).some(a=>bj.f.isLowerCaseMatch(a.connectorId,g.id));"walletConnect"===a.subtype?(d="qr code",e="accent"):"injected"===a.subtype||"announced"===a.subtype?(d=j?"connected":"installed",e=j?"info":"success"):(d=void 0,e=void 0);let k=_.f.hasAnyConnection($.f.CONNECTOR_ID.WALLET_CONNECT),l=("walletConnect"===a.subtype||"external"===a.subtype)&&k;return c.c`
      <w3m-list-wallet
        displayIndex=${b}
        imageSrc=${(0,f.f)(i)}
        .installed=${!0}
        name=${g.name??"Unknown"}
        .tagVariant=${e}
        tagLabel=${(0,f.f)(d)}
        data-testid=${`wallet-selector-${g.id.toLowerCase()}`}
        size="sm"
        @click=${()=>this.onClickConnector(a)}
        tabIdx=${(0,f.f)(this.tabIdx)}
        ?disabled=${l}
        rdnsId=${(0,f.f)(g.explorerWallet?.rdns||void 0)}
        walletRank=${(0,f.f)(g.explorerWallet?.order)}
        .namespaces=${this.getConnectorNamespaces(a)}
      >
      </w3m-list-wallet>
    `}onClickConnector(a){let b=ac.f.state.data?.redirectView;if("walletConnect"===a.subtype){aa.f.setActiveConnector(a.connector),j.f.isMobile()?ac.f.push("AllWallets"):ac.f.push("ConnectingWalletConnect",{redirectView:b});return}if("multiChain"===a.subtype){aa.f.setActiveConnector(a.connector),ac.f.push("ConnectingMultiChain",{redirectView:b});return}if("injected"===a.subtype){aa.f.setActiveConnector(a.connector),ac.f.push("ConnectingExternal",{connector:a.connector,redirectView:b,wallet:a.connector.explorerWallet});return}if("announced"===a.subtype)return"walletConnect"===a.connector.id?void(j.f.isMobile()?ac.f.push("AllWallets"):ac.f.push("ConnectingWalletConnect",{redirectView:b})):(ac.f.push("ConnectingExternal",{connector:a.connector,redirectView:b,wallet:a.connector.explorerWallet}),void 0);ac.f.push("ConnectingExternal",{connector:a.connector,redirectView:b})}renderWallet(a,b){let d=a.wallet,e=h.f.getWalletImage(d),g=_.f.hasAnyConnection($.f.CONNECTOR_ID.WALLET_CONNECT),i=this.loadingTelegram,j="recent"===a.subtype?"recent":void 0,k="recent"===a.subtype?"info":void 0;return c.c`
      <w3m-list-wallet
        displayIndex=${b}
        imageSrc=${(0,f.f)(e)}
        name=${d.name??"Unknown"}
        @click=${()=>this.onClickWallet(a)}
        size="sm"
        data-testid=${`wallet-selector-${d.id}`}
        tabIdx=${(0,f.f)(this.tabIdx)}
        ?loading=${i}
        ?disabled=${g}
        rdnsId=${(0,f.f)(d.rdns||void 0)}
        walletRank=${(0,f.f)(d.order)}
        tagLabel=${(0,f.f)(j)}
        .tagVariant=${k}
      >
      </w3m-list-wallet>
    `}onClickWallet(a){let b=ac.f.state.data?.redirectView,c=i.f.state.activeChain;if("featured"===a.subtype)return void aa.f.selectWalletConnector(a.wallet);if("recent"===a.subtype){if(this.loadingTelegram)return;aa.f.selectWalletConnector(a.wallet);return}if("custom"===a.subtype){if(this.loadingTelegram)return;ac.f.push("ConnectingWalletConnect",{wallet:a.wallet,redirectView:b});return}if(this.loadingTelegram)return;let d=c?aa.f.getConnector({id:a.wallet.id,namespace:c}):void 0;d?ac.f.push("ConnectingExternal",{connector:d,redirectView:b}):ac.f.push("ConnectingWalletConnect",{wallet:a.wallet,redirectView:b})}};cF.styles=cD,cE([(0,d.f)({type:Number})],cF.prototype,"tabIdx",void 0),cE([(0,e.f)()],cF.prototype,"explorerWallets",void 0),cE([(0,e.f)()],cF.prototype,"connections",void 0),cE([(0,e.f)()],cF.prototype,"connectorImages",void 0),cE([(0,e.f)()],cF.prototype,"loadingTelegram",void 0),cF=cE([(0,m.f)("w3m-connector-list")],cF),a.s([],212605);var cG=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let cH=class extends cy.f{constructor(){super(...arguments),this.tabIdx=void 0}render(){return c.c`
      <wui-flex flexDirection="column" gap="2">
        <w3m-connector-list tabIdx=${(0,f.f)(this.tabIdx)}></w3m-connector-list>
        <w3m-all-wallets-widget tabIdx=${(0,f.f)(this.tabIdx)}></w3m-all-wallets-widget>
      </wui-flex>
    `}};cG([(0,d.f)()],cH.prototype,"tabIdx",void 0),cH=cG([(0,m.f)("w3m-wallet-login-list")],cH),a.s([],391641);let cI=q.m`
  :host {
    --connect-scroll--top-opacity: 0;
    --connect-scroll--bottom-opacity: 0;
    --connect-mask-image: none;
  }

  .connect {
    max-height: clamp(360px, 470px, 80vh);
    scrollbar-width: none;
    overflow-y: scroll;
    overflow-x: hidden;
    transition: opacity ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: opacity;
    mask-image: var(--connect-mask-image);
  }

  .guide {
    transition: opacity ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: opacity;
  }

  .connect::-webkit-scrollbar {
    display: none;
  }

  .all-wallets {
    flex-flow: column;
  }

  .connect.disabled,
  .guide.disabled {
    opacity: 0.3;
    pointer-events: none;
    user-select: none;
  }

  wui-separator {
    margin: ${({spacing:a})=>a["3"]} calc(${({spacing:a})=>a["3"]} * -1);
    width: calc(100% + ${({spacing:a})=>a["3"]} * 2);
  }
`;var cJ=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let cK=class extends cb.f{constructor(){super(),this.unsubscribe=[],this.connectors=aa.f.state.connectors,this.authConnector=this.connectors.find(a=>"AUTH"===a.type),this.features=l.f.state.features,this.remoteFeatures=l.f.state.remoteFeatures,this.enableWallets=l.f.state.enableWallets,this.noAdapters=i.f.state.noAdapters,this.walletGuide="get-started",this.checked=cc.f.state.isLegalCheckboxChecked,this.isEmailEnabled=this.remoteFeatures?.email&&!i.f.state.noAdapters,this.isSocialEnabled=this.remoteFeatures?.socials&&this.remoteFeatures.socials.length>0&&!i.f.state.noAdapters,this.isAuthEnabled=this.checkIfAuthEnabled(this.connectors),this.unsubscribe.push(aa.f.subscribeKey("connectors",a=>{this.connectors=a,this.authConnector=this.connectors.find(a=>"AUTH"===a.type),this.isAuthEnabled=this.checkIfAuthEnabled(this.connectors)}),l.f.subscribeKey("features",a=>{this.features=a}),l.f.subscribeKey("remoteFeatures",a=>{this.remoteFeatures=a,this.setEmailAndSocialEnableCheck(this.noAdapters,this.remoteFeatures)}),l.f.subscribeKey("enableWallets",a=>this.enableWallets=a),i.f.subscribeKey("noAdapters",a=>this.setEmailAndSocialEnableCheck(a,this.remoteFeatures)),cc.f.subscribeKey("isLegalCheckboxChecked",a=>this.checked=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a()),this.resizeObserver?.disconnect();let a=this.shadowRoot?.querySelector(".connect");a?.removeEventListener("scroll",this.handleConnectListScroll.bind(this))}firstUpdated(){let a=this.shadowRoot?.querySelector(".connect");a&&(requestAnimationFrame(this.handleConnectListScroll.bind(this)),a?.addEventListener("scroll",this.handleConnectListScroll.bind(this)),this.resizeObserver=new ResizeObserver(()=>{this.handleConnectListScroll()}),this.resizeObserver?.observe(a),this.handleConnectListScroll())}render(){let{termsConditionsUrl:a,privacyPolicyUrl:b}=l.f.state,d=l.f.state.features?.legalCheckbox,e=!!(a||b)&&!!d&&"get-started"===this.walletGuide&&!this.checked,f=l.f.state.enableWalletGuide,g=this.enableWallets,h=this.isSocialEnabled||this.authConnector;return c.c`
      <wui-flex flexDirection="column">
        ${this.legalCheckboxTemplate()}
        <wui-flex
          data-testid="w3m-connect-scroll-view"
          flexDirection="column"
          .padding=${["0","0","4","0"]}
          class=${(0,a7.f)({connect:!0,disabled:e})}
        >
          <wui-flex
            class="connect-methods"
            flexDirection="column"
            gap="2"
            .padding=${h&&g&&f&&"get-started"===this.walletGuide?["0","3","0","3"]:["0","3","3","3"]}
          >
            ${this.renderConnectMethod(e?-1:void 0)}
          </wui-flex>
        </wui-flex>
        ${this.reownBrandingTemplate()}
      </wui-flex>
    `}reownBrandingTemplate(){return aR.f.hasFooter()||!this.remoteFeatures?.reownBranding?null:c.c`<wui-ux-by-reown></wui-ux-by-reown>`}setEmailAndSocialEnableCheck(a,b){this.isEmailEnabled=b?.email&&!a,this.isSocialEnabled=b?.socials&&b.socials.length>0&&!a,this.remoteFeatures=b,this.noAdapters=a}checkIfAuthEnabled(a){let b=a.filter(a=>a.type===ch.f.CONNECTOR_TYPE_AUTH).map(a=>a.chain);return $.f.AUTH_CONNECTOR_SUPPORTED_CHAINS.some(a=>b.includes(a))}renderConnectMethod(a){let b=bP.f.getConnectOrderMethod(this.features,this.connectors);return c.c`${b.map((b,d)=>{switch(b){case"email":return c.c`${this.emailTemplate(a)} ${this.separatorTemplate(d,"email")}`;case"social":return c.c`${this.socialListTemplate(a)}
          ${this.separatorTemplate(d,"social")}`;case"wallet":return c.c`${this.walletListTemplate(a)}
          ${this.separatorTemplate(d,"wallet")}`;default:return null}})}`}checkMethodEnabled(a){switch(a){case"wallet":return this.enableWallets;case"social":return this.isSocialEnabled&&this.isAuthEnabled;case"email":return this.isEmailEnabled&&this.isAuthEnabled;default:return null}}checkIsThereNextMethod(a){let b=bP.f.getConnectOrderMethod(this.features,this.connectors)[a+1];return b?this.checkMethodEnabled(b)?b:this.checkIsThereNextMethod(a+1):void 0}separatorTemplate(a,b){let d=this.checkIsThereNextMethod(a),e="explore"===this.walletGuide;switch(b){case"wallet":return this.enableWallets&&d&&!e?c.c`<wui-separator data-testid="wui-separator" text="or"></wui-separator>`:null;case"email":return this.isAuthEnabled&&this.isEmailEnabled&&"social"!==d&&d?c.c`<wui-separator
              data-testid="w3m-email-login-or-separator"
              text="or"
            ></wui-separator>`:null;case"social":return this.isAuthEnabled&&this.isSocialEnabled&&"email"!==d&&d?c.c`<wui-separator data-testid="wui-separator" text="or"></wui-separator>`:null;default:return null}}emailTemplate(a){return this.isEmailEnabled&&this.isAuthEnabled?c.c`<w3m-email-login-widget tabIdx=${(0,f.f)(a)}></w3m-email-login-widget>`:null}socialListTemplate(a){return this.isSocialEnabled&&this.isAuthEnabled?c.c`<w3m-social-login-widget
      walletGuide=${this.walletGuide}
      tabIdx=${(0,f.f)(a)}
    ></w3m-social-login-widget>`:null}walletListTemplate(a){let b=this.enableWallets,d=this.features?.emailShowWallets===!1,e=this.features?.collapseWallets;return b?(j.f.isTelegram()&&(j.f.isSafari()||j.f.isIos())&&_.f.connectWalletConnect().catch(a=>({})),"explore"===this.walletGuide)?null:this.isAuthEnabled&&(this.isEmailEnabled||this.isSocialEnabled)&&(d||e)?c.c`<wui-list-button
        data-testid="w3m-collapse-wallets-button"
        tabIdx=${(0,f.f)(a)}
        @click=${this.onContinueWalletClick.bind(this)}
        text="Continue with a wallet"
        icon="wallet"
      ></wui-list-button>`:c.c`<w3m-wallet-login-list tabIdx=${(0,f.f)(a)}></w3m-wallet-login-list>`:null}legalCheckboxTemplate(){return"explore"===this.walletGuide?null:c.c`<w3m-legal-checkbox data-testid="w3m-legal-checkbox"></w3m-legal-checkbox>`}handleConnectListScroll(){let a=this.shadowRoot?.querySelector(".connect");a&&(a.scrollHeight>470?(a.style.setProperty("--connect-mask-image",`linear-gradient(
          to bottom,
          rgba(0, 0, 0, calc(1 - var(--connect-scroll--top-opacity))) 0px,
          rgba(200, 200, 200, calc(1 - var(--connect-scroll--top-opacity))) 1px,
          black 100px,
          black calc(100% - 100px),
          rgba(155, 155, 155, calc(1 - var(--connect-scroll--bottom-opacity))) calc(100% - 1px),
          rgba(0, 0, 0, calc(1 - var(--connect-scroll--bottom-opacity))) 100%
        )`),a.style.setProperty("--connect-scroll--top-opacity",ba.f.interpolate([0,50],[0,1],a.scrollTop).toString()),a.style.setProperty("--connect-scroll--bottom-opacity",ba.f.interpolate([0,50],[0,1],a.scrollHeight-a.scrollTop-a.offsetHeight).toString())):(a.style.setProperty("--connect-mask-image","none"),a.style.setProperty("--connect-scroll--top-opacity","0"),a.style.setProperty("--connect-scroll--bottom-opacity","0")))}onContinueWalletClick(){ac.f.push("ConnectWallets")}};cK.styles=cI,cJ([(0,e.f)()],cK.prototype,"connectors",void 0),cJ([(0,e.f)()],cK.prototype,"authConnector",void 0),cJ([(0,e.f)()],cK.prototype,"features",void 0),cJ([(0,e.f)()],cK.prototype,"remoteFeatures",void 0),cJ([(0,e.f)()],cK.prototype,"enableWallets",void 0),cJ([(0,e.f)()],cK.prototype,"noAdapters",void 0),cJ([(0,d.f)()],cK.prototype,"walletGuide",void 0),cJ([(0,e.f)()],cK.prototype,"checked",void 0),cJ([(0,e.f)()],cK.prototype,"isEmailEnabled",void 0),cJ([(0,e.f)()],cK.prototype,"isSocialEnabled",void 0),cJ([(0,e.f)()],cK.prototype,"isAuthEnabled",void 0),cK=cJ([(0,m.f)("w3m-connect-view")],cK),a.s(["W3mConnectView",0,cK],28218);var cL=a.i(683075),cM=a.i(592279),cN=b,cO=a.i(639403);a.i(210380),a.i(595157);var cP=b,cQ=b;let cR=q.m`
  wui-flex {
    width: 100%;
    height: 52px;
    box-sizing: border-box;
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[5]};
    padding-left: ${({spacing:a})=>a[3]};
    padding-right: ${({spacing:a})=>a[3]};
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({spacing:a})=>a[6]};
  }

  wui-text {
    color: ${({tokens:a})=>a.theme.textSecondary};
    min-width: 0;
    flex: 1 1 auto;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  wui-button {
    flex-shrink: 0;
  }

  wui-icon {
    width: 12px;
    height: 12px;
  }
`;var cS=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let cT=class extends cQ.f{constructor(){super(...arguments),this.disabled=!1,this.label="",this.buttonLabel=""}render(){return c.c`
      <wui-flex justifyContent="space-between" alignItems="center">
        <wui-text variant="lg-regular" color="inherit">${this.label}</wui-text>
        <wui-button variant="accent-secondary" size="sm">
          ${this.buttonLabel}
          <wui-icon name="chevronRight" color="inherit" size="inherit" slot="iconRight"></wui-icon>
        </wui-button>
      </wui-flex>
    `}};cT.styles=[o.e,o.j,cR],cS([(0,d.f)({type:Boolean})],cT.prototype,"disabled",void 0),cS([(0,d.f)()],cT.prototype,"label",void 0),cS([(0,d.f)()],cT.prototype,"buttonLabel",void 0),cT=cS([(0,m.f)("wui-cta-button")],cT);let cU=q.m`
  :host {
    display: block;
    padding: 0 ${({spacing:a})=>a["5"]} ${({spacing:a})=>a["5"]};
  }
`;var cV=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let cW=class extends cP.f{constructor(){super(...arguments),this.wallet=void 0}render(){if(!this.wallet)return this.style.display="none",null;let{name:a,app_store:b,play_store:d,chrome_store:e,homepage:f}=this.wallet,g=j.f.isMobile(),h=j.f.isIos(),i=j.f.isAndroid(),k=[b,d,f,e].filter(Boolean).length>1;return k&&!g?c.c`
        <wui-cta-button
          label=${`Don't have ${a}?`}
          buttonLabel="Get"
          @click=${()=>ac.f.push("Downloads",{wallet:this.wallet})}
        ></wui-cta-button>
      `:!k&&f?c.c`
        <wui-cta-button
          label=${`Don't have ${a}?`}
          buttonLabel="Get"
          @click=${this.onHomePage.bind(this)}
        ></wui-cta-button>
      `:b&&h?c.c`
        <wui-cta-button
          label=${`Don't have ${a}?`}
          buttonLabel="Get"
          @click=${this.onAppStore.bind(this)}
        ></wui-cta-button>
      `:d&&i?c.c`
        <wui-cta-button
          label=${`Don't have ${a}?`}
          buttonLabel="Get"
          @click=${this.onPlayStore.bind(this)}
        ></wui-cta-button>
      `:(this.style.display="none",null)}onAppStore(){this.wallet?.app_store&&j.f.openHref(this.wallet.app_store,"_blank")}onPlayStore(){this.wallet?.play_store&&j.f.openHref(this.wallet.play_store,"_blank")}onHomePage(){this.wallet?.homepage&&j.f.openHref(this.wallet.homepage,"_blank")}};cW.styles=[cU],cV([(0,d.f)({type:Object})],cW.prototype,"wallet",void 0),cW=cV([(0,m.f)("w3m-mobile-download-links")],cW),a.s([],121121);let cX=q.m`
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

  wui-wallet-image {
    width: 56px;
    height: 56px;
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
    transition-property: opacity, transform;
    transition-duration: ${({durations:a})=>a.lg};
    transition-timing-function: ${({easings:a})=>a["ease-out-power-2"]};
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

  w3m-mobile-download-links {
    padding: 0px;
    width: 100%;
  }
`;var cY=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};class cZ extends cN.f{constructor(){super(),this.wallet=ac.f.state.data?.wallet,this.connector=ac.f.state.data?.connector,this.timeout=void 0,this.secondaryBtnIcon="refresh",this.onConnect=void 0,this.onRender=void 0,this.onAutoConnect=void 0,this.isWalletConnect=!0,this.unsubscribe=[],this.imageSrc=h.f.getConnectorImage(this.connector)??h.f.getWalletImage(this.wallet),this.name=this.wallet?.name??this.connector?.name??"Wallet",this.isRetrying=!1,this.uri=_.f.state.wcUri,this.error=_.f.state.wcError,this.ready=!1,this.showRetry=!1,this.label=void 0,this.secondaryBtnLabel="Try again",this.secondaryLabel="Accept connection request in the wallet",this.isLoading=!1,this.isMobile=!1,this.onRetry=void 0,this.unsubscribe.push(_.f.subscribeKey("wcUri",a=>{this.uri=a,this.isRetrying&&this.onRetry&&(this.isRetrying=!1,this.onConnect?.())}),_.f.subscribeKey("wcError",a=>this.error=a)),(j.f.isTelegram()||j.f.isSafari())&&j.f.isIos()&&_.f.state.wcUri&&this.onConnect?.()}firstUpdated(){this.onAutoConnect?.(),this.showRetry=!this.onAutoConnect}disconnectedCallback(){this.unsubscribe.forEach(a=>a()),_.f.setWcError(!1),clearTimeout(this.timeout)}render(){this.onRender?.(),this.onShowRetry();let a=this.error?"Connection can be declined if a previous request is still active":this.secondaryLabel,b="";return this.label?b=this.label:(b=`Continue in ${this.name}`,this.error&&(b="Connection declined")),c.c`
      <wui-flex
        data-error=${(0,f.f)(this.error)}
        data-retry=${this.showRetry}
        flexDirection="column"
        alignItems="center"
        .padding=${["10","5","5","5"]}
        gap="6"
      >
        <wui-flex gap="2" justifyContent="center" alignItems="center">
          <wui-wallet-image size="lg" imageSrc=${(0,f.f)(this.imageSrc)}></wui-wallet-image>

          ${this.error?null:this.loaderTemplate()}

          <wui-icon-box
            color="error"
            icon="close"
            size="sm"
            border
            borderColor="wui-color-bg-125"
          ></wui-icon-box>
        </wui-flex>

        <wui-flex flexDirection="column" alignItems="center" gap="6"> <wui-flex
          flexDirection="column"
          alignItems="center"
          gap="2"
          .padding=${["2","0","0","0"]}
        >
          <wui-text align="center" variant="lg-medium" color=${this.error?"error":"primary"}>
            ${b}
          </wui-text>
          <wui-text align="center" variant="lg-regular" color="secondary">${a}</wui-text>
        </wui-flex>

        ${this.secondaryBtnLabel?c.c`
                <wui-button
                  variant="neutral-secondary"
                  size="md"
                  ?disabled=${this.isRetrying||this.isLoading}
                  @click=${this.onTryAgain.bind(this)}
                  data-testid="w3m-connecting-widget-secondary-button"
                >
                  <wui-icon
                    color="inherit"
                    slot="iconLeft"
                    name=${this.secondaryBtnIcon}
                  ></wui-icon>
                  ${this.secondaryBtnLabel}
                </wui-button>
              `:null}
      </wui-flex>

      ${this.isWalletConnect?c.c`
              <wui-flex .padding=${["0","5","5","5"]} justifyContent="center">
                <wui-link
                  @click=${this.onCopyUri}
                  variant="secondary"
                  icon="copy"
                  data-testid="wui-link-copy"
                >
                  Copy link
                </wui-link>
              </wui-flex>
            `:null}

      <w3m-mobile-download-links .wallet=${this.wallet}></w3m-mobile-download-links></wui-flex>
      </wui-flex>
    `}onShowRetry(){if(this.error&&!this.showRetry){this.showRetry=!0;let a=this.shadowRoot?.querySelector("wui-button");a?.animate([{opacity:0},{opacity:1}],{fill:"forwards",easing:"ease"})}}onTryAgain(){_.f.setWcError(!1),this.onRetry?(this.isRetrying=!0,this.onRetry?.()):this.onConnect?.()}loaderTemplate(){let a=cO.f.state.themeVariables["--w3m-border-radius-master"],b=a?parseInt(a.replace("px",""),10):4;return c.c`<wui-loading-thumbnail radius=${9*b}></wui-loading-thumbnail>`}onCopyUri(){try{this.uri&&(j.f.copyToClopboard(this.uri),ad.f.showSuccess("Link copied"))}catch{ad.f.showError("Failed to copy")}}}cZ.styles=cX,cY([(0,e.f)()],cZ.prototype,"isRetrying",void 0),cY([(0,e.f)()],cZ.prototype,"uri",void 0),cY([(0,e.f)()],cZ.prototype,"error",void 0),cY([(0,e.f)()],cZ.prototype,"ready",void 0),cY([(0,e.f)()],cZ.prototype,"showRetry",void 0),cY([(0,e.f)()],cZ.prototype,"label",void 0),cY([(0,e.f)()],cZ.prototype,"secondaryBtnLabel",void 0),cY([(0,e.f)()],cZ.prototype,"secondaryLabel",void 0),cY([(0,e.f)()],cZ.prototype,"isLoading",void 0),cY([(0,d.f)({type:Boolean})],cZ.prototype,"isMobile",void 0),cY([(0,d.f)()],cZ.prototype,"onRetry",void 0),a.s(["f",0,cZ],181557);let c$=class extends cZ{constructor(){if(super(),this.externalViewUnsubscribe=[],this.connectionsByNamespace=_.f.getConnections(this.connector?.chain),this.hasMultipleConnections=this.connectionsByNamespace.length>0,this.remoteFeatures=l.f.state.remoteFeatures,this.currentActiveConnectorId=aa.f.state.activeConnectorIds[this.connector?.chain],!this.connector)throw Error("w3m-connecting-view: No connector provided");let a=this.connector?.chain;this.isAlreadyConnected(this.connector)&&(this.secondaryBtnLabel=void 0,this.label=`This account is already linked, change your account in ${this.connector.name}`,this.secondaryLabel=`To link a new account, open ${this.connector.name} and switch to the account you want to link`),P.f.sendEvent({type:"track",event:"SELECT_WALLET",properties:{name:this.connector.name??"Unknown",platform:"browser",displayIndex:this.wallet?.display_index,walletRank:this.wallet?.order,view:ac.f.state.view}}),this.onConnect=this.onConnectProxy.bind(this),this.onAutoConnect=this.onConnectProxy.bind(this),this.isWalletConnect=!1,this.externalViewUnsubscribe.push(aa.f.subscribeKey("activeConnectorIds",b=>{let c=b[a],d=this.remoteFeatures?.multiWallet,{redirectView:e}=ac.f.state.data??{};c!==this.currentActiveConnectorId&&(this.hasMultipleConnections&&d?(ac.f.replace("ProfileWallets"),ad.f.showSuccess("New Wallet Added")):e?ac.f.replace(e):k.f.close())}),_.f.subscribeKey("connections",this.onConnectionsChange.bind(this)))}disconnectedCallback(){this.externalViewUnsubscribe.forEach(a=>a())}async onConnectProxy(){try{if(this.error=!1,this.connector){if(this.isAlreadyConnected(this.connector))return;(this.connector.id===$.f.CONNECTOR_ID.COINBASE_SDK||this.connector.id===$.f.CONNECTOR_ID.BASE_ACCOUNT)&&this.error||await _.f.connectExternal(this.connector,this.connector.chain)}}catch(a){a instanceof cM.v&&a.originalName===cL.Y.PROVIDER_RPC_ERROR_NAME.USER_REJECTED_REQUEST?P.f.sendEvent({type:"track",event:"USER_REJECTED",properties:{message:a.message}}):P.f.sendEvent({type:"track",event:"CONNECT_ERROR",properties:{message:a?.message??"Unknown"}}),this.error=!0}}onConnectionsChange(a){if(this.connector?.chain&&a.get(this.connector.chain)&&this.isAlreadyConnected(this.connector)){let b=a.get(this.connector.chain)??[],c=this.remoteFeatures?.multiWallet;if(0===b.length)ac.f.replace("Connect");else{let a=a9.f.getConnectionsByConnectorId(this.connectionsByNamespace,this.connector.id).flatMap(a=>a.accounts),d=a9.f.getConnectionsByConnectorId(b,this.connector.id).flatMap(a=>a.accounts);0===d.length?this.hasMultipleConnections&&c?(ac.f.replace("ProfileWallets"),ad.f.showSuccess("Wallet deleted")):k.f.close():!a.every(a=>d.some(b=>bj.f.isLowerCaseMatch(a.address,b.address)))&&c&&ac.f.replace("ProfileWallets")}}}isAlreadyConnected(a){return!!a&&this.connectionsByNamespace.some(b=>bj.f.isLowerCaseMatch(b.connectorId,a.id))}};c$=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,m.f)("w3m-connecting-external-view")],c$),a.s(["W3mConnectingExternalView",0,c$],217283);var c_=b;let c0=z.m`
  wui-flex,
  wui-list-wallet {
    width: 100%;
  }
`;var c1=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let c2=class extends c_.f{constructor(){super(),this.unsubscribe=[],this.activeConnector=aa.f.state.activeConnector,this.unsubscribe.push(aa.f.subscribeKey("activeConnector",a=>this.activeConnector=a))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){return c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        .padding=${["3","5","5","5"]}
        gap="5"
      >
        <wui-flex justifyContent="center" alignItems="center">
          <wui-wallet-image
            size="lg"
            imageSrc=${(0,f.f)(h.f.getConnectorImage(this.activeConnector))}
          ></wui-wallet-image>
        </wui-flex>
        <wui-flex
          flexDirection="column"
          alignItems="center"
          gap="2"
          .padding=${["0","3","0","3"]}
        >
          <wui-text variant="lg-medium" color="primary">
            Select Chain for ${this.activeConnector?.name}
          </wui-text>
          <wui-text align="center" variant="lg-regular" color="secondary"
            >Select which chain to connect to your multi chain wallet</wui-text
          >
        </wui-flex>
        <wui-flex
          flexGrow="1"
          flexDirection="column"
          alignItems="center"
          gap="2"
          .padding=${["2","0","2","0"]}
        >
          ${this.networksTemplate()}
        </wui-flex>
      </wui-flex>
    `}networksTemplate(){return this.activeConnector?.connectors?.map((a,b)=>a.name?c.c`
            <w3m-list-wallet
              displayIndex=${b}
              imageSrc=${(0,f.f)(h.f.getChainImage(a.chain))}
              name=${$.f.CHAIN_NAME_MAP[a.chain]}
              @click=${()=>this.onConnector(a)}
              size="sm"
              data-testid="wui-list-chain-${a.chain}"
              rdnsId=${a.explorerWallet?.rdns}
            ></w3m-list-wallet>
          `:null)}onConnector(a){let b=this.activeConnector?.connectors?.find(b=>b.chain===a.chain),c=ac.f.state.data?.redirectView;b?"walletConnect"===b.id?j.f.isMobile()?ac.f.push("AllWallets"):ac.f.push("ConnectingWalletConnect",{redirectView:c}):ac.f.push("ConnectingExternal",{connector:b,redirectView:c,wallet:this.activeConnector?.explorerWallet}):ad.f.showError("Failed to find connector")}};c2.styles=c0,c1([(0,e.f)()],c2.prototype,"activeConnector",void 0),c2=c1([(0,m.f)("w3m-connecting-multi-chain-view")],c2),a.s(["W3mConnectingMultiChainView",0,c2],904356)},334523,598071,a=>{var b=a.i(569934),c=a.i(853532),d=a.i(383856),e=a.i(588233),f=a.i(695331);function g(a,c={}){let{key:d="fallback",name:i="Fallback",rank:j=!1,shouldThrow:k=h,retryCount:l,retryDelay:m}=c;return({chain:c,pollingInterval:g=4e3,timeout:h,...n})=>{let o=a,p=()=>{},q=(0,f.f)({key:d,name:i,async request({method:a,params:d},e){let f=o,g=async(i=0)=>{let j=f[i]({...n,chain:c,retryCount:0,timeout:h});try{let b=await j.request({method:a,params:d},e);return p({method:a,params:d,response:b,transport:j,status:"success"}),b}catch(e){if(p({error:e,method:a,params:d,transport:j,status:"error"}),k(e)||"eth_sendRawTransactionSync"===a&&e instanceof b.f&&e.walk(a=>a?.code===4)||i===f.length-1||!f.slice(i+1).some(b=>{let{include:d,exclude:e}=b({chain:c}).config.methods||{};return d?d.includes(a):!e||!e.includes(a)}))throw e;return g(i+1)}};return g()},retryCount:l,retryDelay:m,type:"fallback"},{onResponse:a=>p=a,transports:o.map(a=>a({chain:c,retryCount:0}))});if(j){let a="object"==typeof j?j:{};!function({chain:a,interval:b=4e3,onTransports:c,ping:d,sampleCount:f=10,timeout:g=1e3,transports:h,weights:i={}}){let{stability:j=.7,latency:k=.3}=i,l=[],m=async()=>{let i=await Promise.all(h.map(async b=>{let c,e,f=b({chain:a,retryCount:0,timeout:g}),h=Date.now();try{await (d?d({transport:f}):f.request({method:"net_listening"})),e=1}catch{e=0}finally{c=Date.now()}return{latency:c-h,success:e}}));l.push(i),l.length>f&&l.shift();let n=Math.max(...l.map(a=>Math.max(...a.map(({latency:a})=>a))));c(h.map((a,b)=>{let c=l.map(a=>a[b].latency),d=c.reduce((a,b)=>a+b,0)/c.length,e=l.map(a=>a[b].success),f=e.reduce((a,b)=>a+b,0)/e.length;return 0===f?[0,b]:[k*(0===n?1:1-d/n)+j*f,b]}).sort((a,b)=>b[0]-a[0]).map(([,a])=>h[a])),await (0,e.f)(b),m()};m()}({chain:c,interval:a.interval??g,onTransports:a=>o=a,ping:a.ping,sampleCount:a.sampleCount,timeout:a.timeout,transports:o,weights:a.weights})}return q}}function h(a){return!!("code"in a&&"number"==typeof a.code&&(a.code===d.g.code||a.code===d.k.code||a.code===d.B.code||c.s.nodeMessage.test(a.message)||5e3===a.code))}var i=a.i(110163),j=a.i(401564),k=a.i(960398),l=a.i(758331),m=a.i(16555);let n={ConnectorExplorerIds:{[j.f.CONNECTOR_ID.COINBASE]:"d0ca99ff52b99abc48743dad0f7fc891e041be73574f7fac4afe5d4bb83845c8",[j.f.CONNECTOR_ID.COINBASE_SDK]:"d0ca99ff52b99abc48743dad0f7fc891e041be73574f7fac4afe5d4bb83845c8",[j.f.CONNECTOR_ID.BASE_ACCOUNT]:"fd20dc426fb37566d803205b19bbc1d4096b248ac04548e3cfb6b3a38bd033aa",[j.f.CONNECTOR_ID.SAFE]:"225affb176778569276e484e1b92637ad061b01e13a048b35a9d280c3b58970f",[j.f.CONNECTOR_ID.LEDGER]:"19177a98252e07ddfc9af2083ba8e07ef627cb6103467ffebb3f8f4205fd7927",[j.f.CONNECTOR_ID.OKX]:"971e689d0a5be527bac79629b4ee9b925e82208e5168b733496a09c0faed0709",[m.f.METMASK_CONNECTOR_NAME]:"c57ca95b47569778a828d19178114f4db188b89b763c899ba0be274e97267d96",[m.f.TRUST_CONNECTOR_NAME]:"4622a2b2d6af1c9844944291e5e7351a6aa24cd7b23099efac1b2fd875da31a0",[m.f.SOLFLARE_CONNECTOR_NAME]:"1ca0bdd4747578705b1939af023d120677c64fe6ca76add81fda36e350605e79",[m.f.PHANTOM_CONNECTOR_NAME]:"a797aa35c0fadbfc1a53e7f675162ed5226968b44a19ee3d24385c64d1d3c393",[m.f.COIN98_CONNECTOR_NAME]:"2a3c89040ac3b723a1972a33a125b1db11e258a6975d3a61252cd64e6ea5ea01",[m.f.MAGIC_EDEN_CONNECTOR_NAME]:"8b830a2b724a9c3fbab63af6f55ed29c9dfa8a55e732dc88c80a196a2ba136c6",[m.f.BACKPACK_CONNECTOR_NAME]:"2bd8c14e035c2d48f184aaa168559e86b0e3433228d3c4075900a221785019b0",[m.f.BITGET_CONNECTOR_NAME]:"38f5d18bd8522c244bdd70cb4a68e0e718865155811c043f052fb9f1c51de662",[m.f.FRONTIER_CONNECTOR_NAME]:"85db431492aa2e8672e93f4ea7acf10c88b97b867b0d373107af63dc4880f041",[m.f.XVERSE_CONNECTOR_NAME]:"2a87d74ae02e10bdd1f51f7ce6c4e1cc53cd5f2c0b6b5ad0d7b3007d2b13de7b",[m.f.LEATHER_CONNECTOR_NAME]:"483afe1df1df63daf313109971ff3ef8356ddf1cc4e45877d205eee0b7893a13",[m.f.OKX_CONNECTOR_NAME]:"971e689d0a5be527bac79629b4ee9b925e82208e5168b733496a09c0faed0709",[m.f.BINANCE_CONNECTOR_NAME]:"2fafea35bb471d22889ccb49c08d99dd0a18a37982602c33f696a5723934ba25"},NetworkImageIds:{1:"ba0ba0cd-17c6-4806-ad93-f9d174f17900",42161:"3bff954d-5cb0-47a0-9a23-d20192e74600",43114:"30c46e53-e989-45fb-4549-be3bd4eb3b00",56:"93564157-2e8e-4ce7-81df-b264dbee9b00",250:"06b26297-fe0c-4733-5d6b-ffa5498aac00",10:"ab9c186a-c52f-464b-2906-ca59d760a400",137:"41d04d42-da3b-4453-8506-668cc0727900",5e3:"e86fae9b-b770-4eea-e520-150e12c81100",295:"6a97d510-cac8-4e58-c7ce-e8681b044c00",0xaa36a7:"e909ea0a-f92a-4512-c8fc-748044ea6800",84532:"a18a7ecd-e307-4360-4746-283182228e00",1301:"4eeea7ef-0014-4649-5d1d-07271a80f600",130:"2257980a-3463-48c6-cbac-a42d2a956e00",10143:"0a728e83-bacb-46db-7844-948f05434900",143:"0a728e83-bacb-46db-7844-948f05434900",100:"02b53f6a-e3d4-479e-1cb4-21178987d100",9001:"f926ff41-260d-4028-635e-91913fc28e00",324:"b310f07f-4ef7-49f3-7073-2a0a39685800",314:"5a73b3dd-af74-424e-cae0-0de859ee9400",4689:"34e68754-e536-40da-c153-6ef2e7188a00",1088:"3897a66d-40b9-4833-162f-a2c90531c900",1284:"161038da-44ae-4ec7-1208-0ea569454b00",1285:"f1d73bb6-5450-4e18-38f7-fb6484264a00",7777777:"845c60df-d429-4991-e687-91ae45791600",42220:"ab781bbc-ccc6-418d-d32d-789b15da1f00",8453:"7289c336-3981-4081-c5f4-efc26ac64a00",0x4e454152:"3ff73439-a619-4894-9262-4470c773a100",2020:"b8101fc0-9c19-4b6f-ec65-f6dfff106e00",2021:"b8101fc0-9c19-4b6f-ec65-f6dfff106e00",80094:"e329c2c9-59b0-4a02-83e4-212ff3779900",2741:"fc2427d1-5af9-4a9c-8da5-6f94627cd900",30:"fb7e1624-99e3-4c36-ea01-4cfe46c4a300",31:"2eb3d92a-3d77-42aa-87c9-190adb144800","5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp":"a1b58899-f671-4276-6a5e-56ca5bd59700","4uhcVJyU9pJkvQyS88uRDiswHXSCkY3z":"a1b58899-f671-4276-6a5e-56ca5bd59700",EtWTRABZaYq6iMfeYKouRu166VU2xqa1:"a1b58899-f671-4276-6a5e-56ca5bd59700","000000000019d6689c085ae165831e93":"0b4838db-0161-4ffe-022d-532bf03dba00","000000000933ea01ad0ee984209779ba":"39354064-d79b-420b-065d-f980c4b78200","00000008819873e925422c1ff0f99f7c":"b3406e4a-bbfc-44fb-e3a6-89673c78b700","-239":"20f673c0-095e-49b2-07cf-eb5049dcf600","-3":"20f673c0-095e-49b2-07cf-eb5049dcf600","0x2b6653dc":"3502bb86-cc4e-420f-a387-59ea63a28b00","0x94a9059e":"3502bb86-cc4e-420f-a387-59ea63a28b00","0xcd8690dc":"3502bb86-cc4e-420f-a387-59ea63a28b00",pubnet:"778123dc-b439-4766-47b6-f33d4220fe00",testnet:"be768f49-1f36-4a9b-994b-efcd94e7fc00"},ConnectorImageIds:{[j.f.CONNECTOR_ID.COINBASE]:"0c2840c3-5b04-4c44-9661-fbd4b49e1800",[j.f.CONNECTOR_ID.COINBASE_SDK]:"0c2840c3-5b04-4c44-9661-fbd4b49e1800",[j.f.CONNECTOR_ID.BASE_ACCOUNT]:"bba2c8be-7fd1-463e-42b1-796ecb0ad200",[j.f.CONNECTOR_ID.SAFE]:"461db637-8616-43ce-035a-d89b8a1d5800",[j.f.CONNECTOR_ID.LEDGER]:"54a1aa77-d202-4f8d-0fb2-5d2bb6db0300",[j.f.CONNECTOR_ID.WALLET_CONNECT]:"ef1a1fcf-7fe8-4d69-bd6d-fda1345b4400",[j.f.CONNECTOR_ID.INJECTED]:"07ba87ed-43aa-4adf-4540-9e6a2b9cae00"},ConnectorNamesMap:{[j.f.CONNECTOR_ID.INJECTED]:"Browser Wallet",[j.f.CONNECTOR_ID.WALLET_CONNECT]:"WalletConnect",[j.f.CONNECTOR_ID.COINBASE]:"Coinbase",[j.f.CONNECTOR_ID.COINBASE_SDK]:"Coinbase",[j.f.CONNECTOR_ID.BASE_ACCOUNT]:"Base Account",[j.f.CONNECTOR_ID.LEDGER]:"Ledger",[j.f.CONNECTOR_ID.SAFE]:"Safe"},ConnectorTypesMap:{[j.f.CONNECTOR_ID.INJECTED]:"INJECTED",[j.f.CONNECTOR_ID.WALLET_CONNECT]:"WALLET_CONNECT",[j.f.CONNECTOR_ID.EIP6963]:"ANNOUNCED",[j.f.CONNECTOR_ID.AUTH]:"AUTH",[j.f.CONNECTOR_ID.COINBASE]:"EXTERNAL",[j.f.CONNECTOR_ID.COINBASE_SDK]:"EXTERNAL",[j.f.CONNECTOR_ID.BASE_ACCOUNT]:"EXTERNAL",[m.f.CONNECTOR_TYPE_AUTH]:"AUTH"},WalletConnectRpcChainIds:[1,5,0xaa36a7,10,420,42161,421613,137,80001,42220,0x4e454152,0x4e454153,56,97,43114,43113,100,8453,84531,7777777,999,324,280]};function o(a,b){let c=new URL("https://rpc.walletconnect.org/v1/");return c.searchParams.set("chainId",a),c.searchParams.set("projectId",b),c.toString()}a.s(["f",0,n],598071);let p=["near:mainnet","solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp","eip155:1101","eip155:56","eip155:42161","eip155:7777777","eip155:59144","eip155:324","solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1","eip155:5000","solana:4sgjmw1sunhzsxgspuhpqldx6wiyjntz","eip155:80084","eip155:5003","eip155:100","eip155:8453","eip155:42220","eip155:1313161555","eip155:17000","eip155:1","eip155:300","eip155:1313161554","eip155:1329","eip155:84532","eip155:421614","eip155:11155111","eip155:8217","eip155:43114","solana:4uhcVJyU9pJkvQyS88uRDiswHXSCkY3z","eip155:999999999","eip155:11155420","eip155:80002","eip155:97","eip155:43113","eip155:137","eip155:10","eip155:1301","eip155:80094","eip155:80069","eip155:560048","eip155:31","eip155:2818","eip155:57054","eip155:911867","eip155:534351","eip155:1112","eip155:534352","eip155:1111","eip155:146","eip155:130","eip155:1284","eip155:30","eip155:2810","eip155:55931","eip155:5042","bip122:000000000019d6689c085ae165831e93","bip122:000000000933ea01ad0ee984209779ba","tron:0x2b6653dc","tron:0xcd8690dc"],q={extendRpcUrlWithProjectId(a,b){let c=!1;try{c="rpc.walletconnect.org"===new URL(a).host}catch(a){c=!1}if(c){let c=new URL(a);return c.searchParams.has("projectId")||c.searchParams.set("projectId",b),c.toString()}return a},isCaipNetwork:a=>"chainNamespace"in a&&"caipNetworkId"in a,getChainNamespace(a){return this.isCaipNetwork(a)?a.chainNamespace:j.f.CHAIN.EVM},getCaipNetworkId(a){return this.isCaipNetwork(a)?a.caipNetworkId:`${j.f.CHAIN.EVM}:${a.id}`},getDefaultRpcUrl(a,b,c){let d=a.rpcUrls?.default?.http?.[0];return p.includes(b)?o(b,c):d||""},isWcHttpRpcSupported:a=>p.includes(a),extendCaipNetwork(a,{customNetworkImageUrls:b,projectId:c,customRpcUrls:d}){let e=this.getChainNamespace(a),f=this.getCaipNetworkId(a),g=a.rpcUrls?.default?.http?.[0],h=this.getDefaultRpcUrl(a,f,c),i=a?.rpcUrls?.chainDefault?.http?.[0]||g,j=d?.[f]?.map(a=>a.url)||[],k=[...j,...h?[h]:[]],l=[...j];return i&&!l.includes(i)&&l.push(i),{...a,chainNamespace:e,caipNetworkId:f,assets:{imageId:n.NetworkImageIds[a.id],imageUrl:b?.[a.id]},rpcUrls:{...a.rpcUrls,default:{http:k},chainDefault:{http:l}}}},extendCaipNetworks:(a,{customNetworkImageUrls:b,projectId:c,customRpcUrls:d})=>a.map(a=>q.extendCaipNetwork(a,{customNetworkImageUrls:b,customRpcUrls:d,projectId:c})),getViemTransport(a,b,c){let d=[];return c?.forEach(a=>{d.push((0,i.f)(a.url,a.config))}),p.includes(a.caipNetworkId)&&d.push((0,i.f)(o(a.caipNetworkId,b),{fetchOptions:{headers:{"Content-Type":"text/plain"}}})),a?.rpcUrls?.default?.http?.forEach(a=>{d.push((0,i.f)(a))}),g(d)},extendWagmiTransports(a,b,c){if(p.includes(a.caipNetworkId)){let d=this.getDefaultRpcUrl(a,a.caipNetworkId,b);return g([c,(0,i.f)(d)])}return c},getUnsupportedNetwork:a=>({id:a.split(":")[1],caipNetworkId:a,name:j.f.UNSUPPORTED_NETWORK_NAME,chainNamespace:a.split(":")[0],nativeCurrency:{name:"",decimals:0,symbol:""},rpcUrls:{default:{http:[]}}}),getCaipNetworkFromStorage(a){let b=l.f.getActiveCaipNetworkId(),c=k.f.getAllRequestedCaipNetworks(),d=Array.from(k.f.state.chains?.keys()||[]),e=b?.split(":")[0],f=!!e&&d.includes(e),g=c?.find(a=>a.caipNetworkId===b);return f&&!g&&b?this.getUnsupportedNetwork(b):g||a||c?.[0]}};a.s(["f",0,q],334523)}]);})()