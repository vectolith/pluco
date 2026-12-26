(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,96168,a=>{"use strict";a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(56350),e=a.i(90068),f=a.i(149454),g=a.i(803468),h=a.i(82283),i=a.i(639403);a.i(404041);var j=a.i(645975),k=a.i(315193);let l=k.m`
  div {
    width: 100%;
  }

  [data-ready='false'] {
    transform: scale(1.05);
  }

  @media (max-width: 430px) {
    [data-ready='false'] {
      transform: translateY(-50px);
    }
  }
`;var m=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let n=class extends b.f{constructor(){super(),this.bodyObserver=void 0,this.unsubscribe=[],this.iframe=document.getElementById("w3m-iframe"),this.ready=!1,this.unsubscribe.push(g.f.subscribeKey("open",a=>{a||this.onHideIframe()}),g.f.subscribeKey("shake",a=>{a?this.iframe.style.animation="w3m-shake 500ms var(--apkt-easings-ease-out-power-2)":this.iframe.style.animation="none"}))}disconnectedCallback(){this.onHideIframe(),this.unsubscribe.forEach(a=>a()),this.bodyObserver?.unobserve(window.document.body)}async firstUpdated(){await this.syncTheme(),this.iframe.style.display="block";let a=this?.renderRoot?.querySelector("div");this.bodyObserver=new ResizeObserver(b=>{let c=b?.[0]?.contentBoxSize,d=c?.[0]?.inlineSize;this.iframe.style.height="600px",a.style.height="600px",h.f.state.enableEmbedded?this.updateFrameSizeForEmbeddedMode():(d&&d<=430?(this.iframe.style.width="100%",this.iframe.style.left="0px",this.iframe.style.bottom="0px",this.iframe.style.top="unset"):(this.iframe.style.width="360px",this.iframe.style.left="calc(50% - 180px)",this.iframe.style.top="calc(50% - 300px + 32px)",this.iframe.style.bottom="unset"),this.onShowIframe())}),this.bodyObserver.observe(window.document.body)}render(){return c.c`<div data-ready=${this.ready} id="w3m-frame-container"></div>`}onShowIframe(){let a=window.innerWidth<=430;this.ready=!0,this.iframe.style.animation=a?"w3m-iframe-zoom-in-mobile 200ms var(--apkt-easings-ease-out-power-2)":"w3m-iframe-zoom-in 200ms var(--apkt-easings-ease-out-power-2)"}onHideIframe(){this.iframe.style.display="none",this.iframe.style.animation="w3m-iframe-fade-out 200ms var(--apkt-easings-ease-out-power-2)"}async syncTheme(){let a=f.f.getAuthConnector();if(a){let b=i.f.getSnapshot().themeMode,c=i.f.getSnapshot().themeVariables;await a.provider.syncTheme({themeVariables:c,w3mThemeVariables:(0,e.f)(c,b)})}}async updateFrameSizeForEmbeddedMode(){let a=this?.renderRoot?.querySelector("div");await new Promise(a=>{setTimeout(a,300)});let b=this.getBoundingClientRect();a.style.width="100%",this.iframe.style.left=`${b.left}px`,this.iframe.style.top=`${b.top}px`,this.iframe.style.width=`${b.width}px`,this.iframe.style.height=`${b.height}px`,this.onShowIframe()}};n.styles=l,m([(0,d.f)()],n.prototype,"ready",void 0),n=m([(0,j.f)("w3m-approve-transaction-view")],n),a.s(["W3mApproveTransactionView",0,n],594405);var o=b,p=a.i(360334);a.i(62238);var q=b,r=a.i(120119);a.i(852634),a.i(864380),a.i(839009);var s=a.i(459088),t=a.i(162611);let u=t.m`
  a {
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
        ${({easings:a})=>a["ease-out-power-2"]},
      border ${({durations:a})=>a.lg} ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color, box-shadow, border;
  }

  /* -- Variants --------------------------------------------------------------- */
  a[data-type='success'] {
    background-color: ${({tokens:a})=>a.core.backgroundSuccess};
    color: ${({tokens:a})=>a.core.textSuccess};
  }

  a[data-type='error'] {
    background-color: ${({tokens:a})=>a.core.backgroundError};
    color: ${({tokens:a})=>a.core.textError};
  }

  a[data-type='warning'] {
    background-color: ${({tokens:a})=>a.core.backgroundWarning};
    color: ${({tokens:a})=>a.core.textWarning};
  }

  /* -- Sizes --------------------------------------------------------------- */
  a[data-size='sm'] {
    height: 24px;
  }

  a[data-size='md'] {
    height: 28px;
  }

  a[data-size='lg'] {
    height: 32px;
  }

  a[data-size='sm'] > wui-image,
  a[data-size='sm'] > wui-icon {
    width: 16px;
    height: 16px;
  }

  a[data-size='md'] > wui-image,
  a[data-size='md'] > wui-icon {
    width: 20px;
    height: 20px;
  }

  a[data-size='lg'] > wui-image,
  a[data-size='lg'] > wui-icon {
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
    a[data-type='success']:not(:disabled):hover {
      background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
      box-shadow: 0px 0px 0px 1px ${({tokens:a})=>a.core.borderSuccess};
    }

    a[data-type='error']:not(:disabled):hover {
      background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
      box-shadow: 0px 0px 0px 1px ${({tokens:a})=>a.core.borderError};
    }

    a[data-type='warning']:not(:disabled):hover {
      background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
      box-shadow: 0px 0px 0px 1px ${({tokens:a})=>a.core.borderWarning};
    }
  }

  a[data-type='success']:not(:disabled):focus-visible {
    box-shadow:
      0px 0px 0px 1px ${({tokens:a})=>a.core.backgroundAccentPrimary},
      0px 0px 0px 4px ${({tokens:a})=>a.core.foregroundAccent020};
  }

  a[data-type='error']:not(:disabled):focus-visible {
    box-shadow:
      0px 0px 0px 1px ${({tokens:a})=>a.core.backgroundAccentPrimary},
      0px 0px 0px 4px ${({tokens:a})=>a.core.foregroundAccent020};
  }

  a[data-type='warning']:not(:disabled):focus-visible {
    box-shadow:
      0px 0px 0px 1px ${({tokens:a})=>a.core.backgroundAccentPrimary},
      0px 0px 0px 4px ${({tokens:a})=>a.core.foregroundAccent020};
  }

  a:disabled {
    opacity: 0.5;
  }
`;var v=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let w={sm:"md-regular",md:"lg-regular",lg:"lg-regular"},x={success:"sealCheck",error:"warning",warning:"exclamationCircle"},y=class extends q.f{constructor(){super(...arguments),this.type="success",this.size="md",this.imageSrc=void 0,this.disabled=!1,this.href="",this.text=void 0}render(){return c.c`
      <a
        rel="noreferrer"
        target="_blank"
        href=${this.href}
        class=${this.disabled?"disabled":""}
        data-type=${this.type}
        data-size=${this.size}
      >
        ${this.imageTemplate()}
        <wui-text variant=${w[this.size]} color="inherit">${this.text}</wui-text>
      </a>
    `}imageTemplate(){return this.imageSrc?c.c`<wui-image src=${this.imageSrc} size="inherit"></wui-image>`:c.c`<wui-icon
      name=${x[this.type]}
      weight="fill"
      color="inherit"
      size="inherit"
      class="image-icon"
    ></wui-icon>`}};y.styles=[s.e,s.j,u],v([(0,r.f)()],y.prototype,"type",void 0),v([(0,r.f)()],y.prototype,"size",void 0),v([(0,r.f)()],y.prototype,"imageSrc",void 0),v([(0,r.f)({type:Boolean})],y.prototype,"disabled",void 0),v([(0,r.f)()],y.prototype,"href",void 0),v([(0,r.f)()],y.prototype,"text",void 0),y=v([(0,j.f)("wui-semantic-chip")],y),a.i(249536);let z=class extends o.f{render(){return c.c`
      <wui-flex flexDirection="column" alignItems="center" gap="5" padding="5">
        <wui-text variant="md-regular" color="primary">Follow the instructions on</wui-text>
        <wui-semantic-chip
          icon="externalLink"
          variant="fill"
          text=${p.W.SECURE_SITE_DASHBOARD}
          href=${p.W.SECURE_SITE_DASHBOARD}
          imageSrc=${p.W.SECURE_SITE_FAVICON}
          data-testid="w3m-secure-website-button"
        >
        </wui-semantic-chip>
        <wui-text variant="sm-regular" color="secondary">
          You will have to reconnect for security reasons
        </wui-text>
      </wui-flex>
    `}};z=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,j.f)("w3m-upgrade-wallet-view")],z),a.s(["W3mUpgradeWalletView",0,z],15451);var A=b,B=a.i(401564),C=a.i(960398),D=a.i(971080),E=a.i(194712),F=a.i(564126),G=a.i(824652),H=a.i(979484),I=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let J=class extends A.f{constructor(){super(...arguments),this.loading=!1,this.switched=!1,this.text="",this.network=C.f.state.activeCaipNetwork}render(){return c.c`
      <wui-flex flexDirection="column" gap="2" .padding=${["6","4","3","4"]}>
        ${this.togglePreferredAccountTypeTemplate()} ${this.toggleSmartAccountVersionTemplate()}
      </wui-flex>
    `}toggleSmartAccountVersionTemplate(){return c.c`
      <w3m-tooltip-trigger text="Changing the smart account version will reload the page">
        <wui-list-item
          icon=${this.isV6()?"arrowTop":"arrowBottom"}
          ?rounded=${!0}
          ?chevron=${!0}
          data-testid="account-toggle-smart-account-version"
          @click=${this.toggleSmartAccountVersion.bind(this)}
        >
          <wui-text variant="lg-regular" color="primary"
            >Force Smart Account Version ${this.isV6()?"7":"6"}</wui-text
          >
        </wui-list-item>
      </w3m-tooltip-trigger>
    `}isV6(){return"v6"===(G.f.get("dapp_smart_account_version")||"v6")}toggleSmartAccountVersion(){G.f.set("dapp_smart_account_version",this.isV6()?"v7":"v6"),"u">typeof window&&window?.location?.reload()}togglePreferredAccountTypeTemplate(){let a=this.network?.chainNamespace,b=C.f.checkIfSmartAccountEnabled(),d=f.f.getConnectorId(a);return f.f.getAuthConnector()&&d===B.f.CONNECTOR_ID.AUTH&&b?(this.switched||(this.text=(0,F.P)(a)===H.P.ACCOUNT_TYPES.SMART_ACCOUNT?"Switch to your EOA":"Switch to your Smart Account"),c.c`
      <wui-list-item
        icon="swapHorizontal"
        ?rounded=${!0}
        ?chevron=${!0}
        ?loading=${this.loading}
        @click=${this.changePreferredAccountType.bind(this)}
        data-testid="account-toggle-preferred-account-type"
      >
        <wui-text variant="lg-regular" color="primary">${this.text}</wui-text>
      </wui-list-item>
    `):null}async changePreferredAccountType(){let a=this.network?.chainNamespace,b=C.f.checkIfSmartAccountEnabled(),c=(0,F.P)(a)!==H.P.ACCOUNT_TYPES.SMART_ACCOUNT&&b?H.P.ACCOUNT_TYPES.SMART_ACCOUNT:H.P.ACCOUNT_TYPES.EOA;f.f.getAuthConnector()&&(this.loading=!0,await D.f.setPreferredAccountType(c,a),this.text=c===H.P.ACCOUNT_TYPES.SMART_ACCOUNT?"Switch to your EOA":"Switch to your Smart Account",this.switched=!0,E.f.resetSend(),this.loading=!1,this.requestUpdate())}};I([(0,d.f)()],J.prototype,"loading",void 0),I([(0,d.f)()],J.prototype,"switched",void 0),I([(0,d.f)()],J.prototype,"text",void 0),I([(0,d.f)()],J.prototype,"network",void 0),J=I([(0,j.f)("w3m-smart-account-settings-view")],J),a.s(["W3mSmartAccountSettingsView",0,J],578548);var K=b;a.i(684326);var L=a.i(765090),M=a.i(227302),N=a.i(313730),O=a.i(653157),P=a.i(811424),Q=b;a.i(383227),a.i(630352);let R=t.m`
  :host {
    width: 100%;
  }

  button {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[4]};
    padding: ${({spacing:a})=>a[4]};
  }

  .name {
    max-width: 75%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (hover: hover) and (pointer: fine) {
    button:hover:enabled {
      cursor: pointer;
      background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
      border-radius: ${({borderRadius:a})=>a[6]};
    }
  }

  button:disabled {
    opacity: 0.5;
    cursor: default;
  }

  button:focus-visible:enabled {
    box-shadow: 0 0 0 4px ${({tokens:a})=>a.core.foregroundAccent040};
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }
`;var S=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let T=class extends Q.f{constructor(){super(...arguments),this.name="",this.registered=!1,this.loading=!1,this.disabled=!1}render(){return c.c`
      <button ?disabled=${this.disabled}>
        <wui-text class="name" color="primary" variant="md-regular">${this.name}</wui-text>
        ${this.templateRightContent()}
      </button>
    `}templateRightContent(){return this.loading?c.c`<wui-loading-spinner size="lg" color="primary"></wui-loading-spinner>`:this.registered?c.c`<wui-tag variant="info" size="sm">Registered</wui-tag>`:c.c`<wui-tag variant="success" size="sm">Available</wui-tag>`}};T.styles=[s.e,s.j,R],S([(0,r.f)()],T.prototype,"name",void 0),S([(0,r.f)({type:Boolean})],T.prototype,"registered",void 0),S([(0,r.f)({type:Boolean})],T.prototype,"loading",void 0),S([(0,r.f)({type:Boolean})],T.prototype,"disabled",void 0),T=S([(0,j.f)("wui-account-name-suggestion-item")],T);var U=b;a.i(234051);var V=a.i(829389);a.i(835902);let W=t.m`
  :host {
    position: relative;
    width: 100%;
    display: inline-block;
  }

  :host([disabled]) {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .base-name {
    position: absolute;
    right: ${({spacing:a})=>a[4]};
    top: 50%;
    transform: translateY(-50%);
    text-align: right;
    padding: ${({spacing:a})=>a[1]};
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    border-radius: ${({borderRadius:a})=>a[1]};
  }
`;var X=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let Y=class extends U.f{constructor(){super(...arguments),this.disabled=!1,this.loading=!1}render(){return c.c`
      <wui-input-text
        value=${(0,V.f)(this.value)}
        ?disabled=${this.disabled}
        .value=${this.value||""}
        data-testid="wui-ens-input"
        icon="search"
        inputRightPadding="5xl"
        .onKeyDown=${this.onKeyDown}
      ></wui-input-text>
    `}};Y.styles=[s.e,W],X([(0,r.f)()],Y.prototype,"errorMessage",void 0),X([(0,r.f)({type:Boolean})],Y.prototype,"disabled",void 0),X([(0,r.f)()],Y.prototype,"value",void 0),X([(0,r.f)({type:Boolean})],Y.prototype,"loading",void 0),X([(0,r.f)({attribute:!1})],Y.prototype,"onKeyDown",void 0),Y=X([(0,j.f)("wui-ens-input")],Y),a.i(443452),a.i(907170),a.i(421147);var Z=a.i(305840);let $=t.m`
  wui-flex {
    width: 100%;
  }

  .suggestion {
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[4]};
  }

  .suggestion:hover:not(:disabled) {
    cursor: pointer;
    border: none;
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
    border-radius: ${({borderRadius:a})=>a[6]};
    padding: ${({spacing:a})=>a[4]};
  }

  .suggestion:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .suggestion:focus-visible:not(:disabled) {
    box-shadow: 0 0 0 4px ${({tokens:a})=>a.core.foregroundAccent040};
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  .suggested-name {
    max-width: 75%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  form {
    width: 100%;
    position: relative;
  }

  .input-submit-button,
  .input-loading-spinner {
    position: absolute;
    top: 22px;
    transform: translateY(-50%);
    right: 10px;
  }
`;var _=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let aa=class extends K.f{constructor(){super(),this.formRef=(0,L.J)(),this.usubscribe=[],this.name="",this.error="",this.loading=N.f.state.loading,this.suggestions=N.f.state.suggestions,this.profileName=C.f.getAccountData()?.profileName,this.onDebouncedNameInputChange=M.f.debounce(a=>{a.length<4?this.error="Name must be at least 4 characters long":Z.f.isValidReownName(a)?(this.error="",N.f.getSuggestions(a)):this.error="The value is not a valid username"}),this.usubscribe.push(N.f.subscribe(a=>{this.suggestions=a.suggestions,this.loading=a.loading}),C.f.subscribeChainProp("accountState",a=>{this.profileName=a?.profileName,a?.profileName&&(this.error="You already own a name")}))}firstUpdated(){this.formRef.value?.addEventListener("keydown",this.onEnterKey.bind(this))}disconnectedCallback(){super.disconnectedCallback(),this.usubscribe.forEach(a=>a()),this.formRef.value?.removeEventListener("keydown",this.onEnterKey.bind(this))}render(){return c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        gap="4"
        .padding=${["1","3","4","3"]}
      >
        <form ${(0,L.C)(this.formRef)} @submit=${this.onSubmitName.bind(this)}>
          <wui-ens-input
            @inputChange=${this.onNameInputChange.bind(this)}
            .errorMessage=${this.error}
            .value=${this.name}
            .onKeyDown=${this.onKeyDown.bind(this)}
          >
          </wui-ens-input>
          ${this.submitButtonTemplate()}
          <input type="submit" hidden />
        </form>
        ${this.templateSuggestions()}
      </wui-flex>
    `}submitButtonTemplate(){let a=this.suggestions.find(a=>a.name?.split(".")?.[0]===this.name&&a.registered);if(this.loading)return c.c`<wui-loading-spinner
        class="input-loading-spinner"
        color="secondary"
      ></wui-loading-spinner>`;let b=`${this.name}${B.f.WC_NAME_SUFFIX}`;return c.c`
      <wui-icon-link
        ?disabled=${!!a}
        class="input-submit-button"
        size="sm"
        icon="chevronRight"
        iconColor=${a?"default":"accent-primary"}
        @click=${()=>this.onSubmitName(b)}
      >
      </wui-icon-link>
    `}onNameInputChange(a){let b=Z.f.validateReownName(a.detail||"");this.name=b,this.onDebouncedNameInputChange(b)}onKeyDown(a){1!==a.key.length||Z.f.isValidReownName(a.key)||a.preventDefault()}templateSuggestions(){return!this.name||this.name.length<4||this.error?null:c.c`<wui-flex flexDirection="column" gap="1" alignItems="center">
      ${this.suggestions.map(a=>c.c`<wui-account-name-suggestion-item
            name=${a.name}
            ?registered=${a.registered}
            ?loading=${this.loading}
            ?disabled=${a.registered||this.loading}
            data-testid="account-name-suggestion"
            @click=${()=>this.onSubmitName(a.name)}
          ></wui-account-name-suggestion-item>`)}
    </wui-flex>`}isAllowedToSubmit(a){let b=a.split(".")?.[0],c=this.suggestions.find(a=>a.name?.split(".")?.[0]===b&&a.registered);return!this.loading&&!this.error&&!this.profileName&&b&&N.f.validateName(b)&&!c}async onSubmitName(a){try{if(!this.isAllowedToSubmit(a))return;O.f.sendEvent({type:"track",event:"REGISTER_NAME_INITIATED",properties:{isSmartAccount:(0,F.P)(C.f.state.activeChain)===H.P.ACCOUNT_TYPES.SMART_ACCOUNT,ensName:a}}),await N.f.registerName(a),O.f.sendEvent({type:"track",event:"REGISTER_NAME_SUCCESS",properties:{isSmartAccount:(0,F.P)(C.f.state.activeChain)===H.P.ACCOUNT_TYPES.SMART_ACCOUNT,ensName:a}})}catch(b){P.f.showError(b.message),O.f.sendEvent({type:"track",event:"REGISTER_NAME_ERROR",properties:{isSmartAccount:(0,F.P)(C.f.state.activeChain)===H.P.ACCOUNT_TYPES.SMART_ACCOUNT,ensName:a,error:M.f.parseError(b)}})}}onEnterKey(a){if("Enter"===a.key&&this.name&&this.isAllowedToSubmit(this.name)){let a=`${this.name}${B.f.WC_NAME_SUFFIX}`;this.onSubmitName(a)}}};aa.styles=$,_([(0,r.f)()],aa.prototype,"errorMessage",void 0),_([(0,d.f)()],aa.prototype,"name",void 0),_([(0,d.f)()],aa.prototype,"error",void 0),_([(0,d.f)()],aa.prototype,"loading",void 0),_([(0,d.f)()],aa.prototype,"suggestions",void 0),_([(0,d.f)()],aa.prototype,"profileName",void 0),aa=_([(0,j.f)("w3m-register-account-name-view")],aa),a.s(["W3mRegisterAccountNameView",0,aa],329195);var ab=b,ac=a.i(576599),ad=a.i(221728);a.i(534420),a.i(746650),a.i(210380);let ae=k.m`
  .continue-button-container {
    width: 100%;
  }
`,af=class extends ab.f{render(){return c.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        gap="6"
        .padding=${["0","0","4","0"]}
      >
        ${this.onboardingTemplate()} ${this.buttonsTemplate()}
        <wui-link
          @click=${()=>{M.f.openHref(ac.f.URLS.FAQ,"_blank")}}
        >
          Learn more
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
        <wui-icon-box size="xl" color="success" icon="checkmark"></wui-icon-box>
      </wui-flex>
      <wui-flex flexDirection="column" alignItems="center" gap="3">
        <wui-text align="center" variant="md-medium" color="primary">
          Account name chosen successfully
        </wui-text>
        <wui-text align="center" variant="md-regular" color="primary">
          You can now fund your account and trade crypto
        </wui-text>
      </wui-flex>
    </wui-flex>`}buttonsTemplate(){return c.c`<wui-flex
      .padding=${["0","4","0","4"]}
      gap="3"
      class="continue-button-container"
    >
      <wui-button fullWidth size="lg" borderRadius="xs" @click=${this.redirectToAccount.bind(this)}
        >Let's Go!
      </wui-button>
    </wui-flex>`}redirectToAccount(){ad.f.replace("Account")}};af.styles=ae,af=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,j.f)("w3m-register-account-name-success-view")],af),a.s(["W3mRegisterAccountNameSuccess",0,af],420136),a.i(594405),a.i(15451),a.i(578548),a.i(329195),a.i(420136),a.s(["W3mApproveTransactionView",0,n,"W3mRegisterAccountNameSuccess",0,af,"W3mRegisterAccountNameView",0,aa,"W3mSmartAccountSettingsView",0,J,"W3mUpgradeWalletView",0,z],96168)}]);