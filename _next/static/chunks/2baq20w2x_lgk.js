(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,295191,298009,a=>{var b=a.i(401564),c=a.i(376527),d=a.i(886259),e=a.i(24742),f=a.i(960398),g=a.i(564126),h=a.i(681285);class i{constructor(a){this.getNonce=a.getNonce}async createMessage(a){let c={accountAddress:a.accountAddress,chainId:a.chainId,version:"1",domain:"u"<typeof document?"Unknown Domain":document.location.host,uri:"u"<typeof document?"Unknown URI":document.location.href,resources:this.resources,nonce:await this.getNonce(a),issuedAt:this.stringifyDate(new Date),statement:a.chainId.startsWith(`${b.f.CHAIN.SOLANA}:`)?b.f.SOLANA_SIGN_IN.STATEMENT:void 0,expirationTime:void 0,notBefore:void 0};return Object.assign(c,{toString:()=>this.stringify(c)})}stringify(a){let c=this.getNetworkName(a.chainId);return[`${a.domain} wants you to sign in with your ${c} account:`,a.accountAddress,a.statement?`
${a.statement}
`:"",`URI: ${a.uri}`,`Version: ${a.version}`,`Chain ID: ${b.f.SOLANA_SIGN_IN.MESSAGE_CHAIN_IDS[a.chainId]??a.chainId}`,`Nonce: ${a.nonce}`,a.issuedAt&&`Issued At: ${a.issuedAt}`,a.expirationTime&&`Expiration Time: ${a.expirationTime}`,a.notBefore&&`Not Before: ${a.notBefore}`,a.requestId&&`Request ID: ${a.requestId}`,a.resources?.length&&a.resources.reduce((a,b)=>`${a}
- ${b}`,"Resources:")].filter(a=>"string"==typeof a).join("\n").trim()}getNetworkName(a){let b=f.f.getAllRequestedCaipNetworks();return h.g.getNetworkNameByCaipNetworkId(b,a)}stringifyDate(a){return a.toISOString()}}a.s(["ReownAuthenticationMessenger",0,i],298009),a.s(["ReownAuthentication",0,class{constructor(a={}){this.otpUuid=null,this.listeners={sessionChanged:[]},this.localAuthStorageKey=a.localAuthStorageKey||c.A.SIWX_AUTH_TOKEN,this.localNonceStorageKey=a.localNonceStorageKey||c.A.SIWX_NONCE_TOKEN,this.required=a.required??!0,this.messenger=new i({getNonce:this.getNonce.bind(this)})}async createMessage(a){return this.messenger.createMessage(a)}async addSession(a){let b=await this.request({method:"POST",key:"authenticate",body:{data:a.data,message:a.message,signature:a.signature,clientId:this.getClientId(),walletInfo:this.getWalletInfo()},headers:["nonce","otp"]});this.setStorageToken(b.token,this.localAuthStorageKey),this.emit("sessionChanged",a),this.setAppKitAccountUser(function(a){let b=a.split(".");if(3!==b.length)throw Error("Invalid token");let c=b[1];if("string"!=typeof c)throw Error("Invalid token");let d=c.replace(/-/gu,"+").replace(/_/gu,"/");return JSON.parse(atob(d.padEnd(d.length+(4-d.length%4)%4,"=")))}(b.token)),this.otpUuid=null}async getSessions(a,b){try{if(!this.getStorageToken(this.localAuthStorageKey))return[];let c=await this.request({method:"GET",key:"me",query:{},headers:["auth"]});if(!c)return[];let d=c.address.toLowerCase()===b.toLowerCase(),e=c.caip2Network===a;if(!d||!e)return[];let f={data:{accountAddress:c.address,chainId:c.caip2Network},message:"",signature:""};return this.emit("sessionChanged",f),this.setAppKitAccountUser(c),[f]}catch{return[]}}async revokeSession(a,b){return Promise.resolve(this.clearStorageTokens())}async setSessions(a){if(0===a.length)this.clearStorageTokens();else{let b=a.find(a=>a.data.chainId===(0,g.V)()?.caipNetworkId)||a[0];await this.addSession(b)}}getRequired(){return this.required}async getSessionAccount(){if(!this.getStorageToken(this.localAuthStorageKey))throw Error("Not authenticated");return this.request({method:"GET",key:"me",body:void 0,query:{includeAppKitAccount:!0},headers:["auth"]})}async setSessionAccountMetadata(a=null){if(!this.getStorageToken(this.localAuthStorageKey))throw Error("Not authenticated");return this.request({method:"PUT",key:"account-metadata",body:{metadata:a},headers:["auth"]})}on(a,b){return this.listeners[a].push(b),()=>{this.listeners[a]=this.listeners[a].filter(a=>a!==b)}}removeAllListeners(){Object.keys(this.listeners).forEach(a=>{this.listeners[a]=[]})}async requestEmailOtp({email:a,account:b}){let c=await this.request({method:"POST",key:"otp",body:{email:a,account:b}});return this.otpUuid=c.uuid,this.messenger.resources=[`email:${a}`],c}confirmEmailOtp({code:a}){return this.request({method:"PUT",key:"otp",body:{code:a},headers:["otp"]})}async request({method:a,key:c,query:d,body:e,headers:f}){let{projectId:g,st:h,sv:i}=this.getSDKProperties(),j=new URL(`${b.f.W3M_API_URL}/auth/v1/${String(c)}`);j.searchParams.set("projectId",g),j.searchParams.set("st",h),j.searchParams.set("sv",i),d&&Object.entries(d).forEach(([a,b])=>j.searchParams.set(a,String(b)));let k=await fetch(j,{method:a,body:e?JSON.stringify(e):void 0,headers:Array.isArray(f)?f.reduce((a,b)=>{switch(b){case"nonce":a["x-nonce-jwt"]=`Bearer ${this.getStorageToken(this.localNonceStorageKey)}`;break;case"auth":a.Authorization=`Bearer ${this.getStorageToken(this.localAuthStorageKey)}`;break;case"otp":this.otpUuid&&(a["x-otp"]=this.otpUuid)}return a},{}):void 0});if(!k.ok)throw Error(await k.text());return k.headers.get("content-type")?.includes("application/json")?k.json():null}getStorageToken(a){return c.y.getItem(a)}setStorageToken(a,b){c.y.setItem(b,a)}clearStorageTokens(){this.otpUuid=null,c.y.removeItem(this.localAuthStorageKey),c.y.removeItem(this.localNonceStorageKey),this.emit("sessionChanged",void 0)}async getNonce(){let{nonce:a,token:b}=await this.request({method:"GET",key:"nonce"});return this.setStorageToken(b,this.localNonceStorageKey),a}getClientId(){return e.f.state.clientId}getWalletInfo(){let a=f.f.getAccountData()?.connectedWalletInfo;if(!a)return;if("social"in a&&"identifier"in a)return{type:"social",social:a.social,identifier:a.identifier};let{name:b,icon:c}=a,d="unknown";switch(a.type){case"EXTERNAL":case"INJECTED":case"ANNOUNCED":d="extension";break;case"WALLET_CONNECT":d="walletconnect";break;default:d="unknown"}return{type:d,name:b,icon:c}}getSDKProperties(){return d.f._getSdkProperties()}emit(a,b){this.listeners[a].forEach(a=>a(b))}setAppKitAccountUser(a){let{email:c}=a;c&&Object.values(b.f.CHAIN).forEach(a=>{f.f.setAccountProp("user",{email:c},a)})}}],295191)},818329,a=>{a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(120119);a.i(404041);var e=a.i(645975),f=a.i(315193);let g=f.m`
  .email-sufixes {
    display: flex;
    flex-direction: row;
    gap: var(--wui-spacing-3xs);
    overflow-x: auto;
    max-width: 100%;
    margin-top: var(--wui-spacing-s);
    margin-bottom: calc(-1 * var(--wui-spacing-m));
    padding-bottom: var(--wui-spacing-m);
    margin-left: calc(-1 * var(--wui-spacing-m));
    margin-right: calc(-1 * var(--wui-spacing-m));
    padding-left: var(--wui-spacing-m);
    padding-right: var(--wui-spacing-m);

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;var h=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let i=["@gmail.com","@outlook.com","@yahoo.com","@hotmail.com","@aol.com","@icloud.com","@zoho.com"],j=class extends b.f{constructor(){super(...arguments),this.email=""}render(){let a=i.filter(this.filter.bind(this)).map(this.item.bind(this));return 0===a.length?null:c.c`<div class="email-sufixes">${a}</div>`}filter(a){if(!this.email)return!1;let b=this.email.split("@");if(b.length<2)return!0;let c=b.pop();return a.includes(c)&&a!==`@${c}`}item(a){let b=()=>{let b=this.email.split("@");b.length>1&&b.pop();let c=b[0]+a;this.dispatchEvent(new CustomEvent("change",{detail:c,bubbles:!0,composed:!0}))};return c.c`<wui-button variant="neutral" size="sm" @click=${b}
      >${a}</wui-button
    >`}};j.styles=[g],h([(0,d.f)()],j.prototype,"email",void 0),j=h([(0,e.f)("w3m-email-suffixes-widget")],j),a.s(["W3mEmailSuffixesWidget",0,j],1206);var k=b;let l=f.m`
  .recent-emails {
    display: flex;
    flex-direction: column;
    padding: var(--wui-spacing-s) 0;
    border-top: 1px solid var(--wui-color-gray-glass-005);
    border-bottom: 1px solid var(--wui-color-gray-glass-005);
  }

  .recent-emails-heading {
    margin-bottom: var(--wui-spacing-s);
  }

  .recent-emails-list-item {
    --wui-color-gray-glass-002: transparent;
  }
`;var m=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let n=class extends k.f{constructor(){super(...arguments),this.emails=[]}render(){return 0===this.emails.length?null:c.c`<div class="recent-emails">
      <wui-text variant="micro-600" color="fg-200" class="recent-emails-heading"
        >Recently used emails</wui-text
      >
      ${this.emails.map(this.item.bind(this))}
    </div>`}item(a){let b=()=>{this.dispatchEvent(new CustomEvent("select",{detail:a,bubbles:!0,composed:!0}))};return c.c`<wui-list-item
      @click=${b}
      ?chevron=${!0}
      icon="mail"
      iconVariant="overlay"
      class="recent-emails-list-item"
    >
      <wui-text variant="paragraph-500" color="fg-100">${a}</wui-text>
    </wui-list-item>`}};n.styles=[l],m([(0,d.f)()],n.prototype,"emails",void 0),n=m([(0,e.f)("w3m-recent-emails-widget")],n),a.s(["W3mRecentEmailsWidget",0,n],373050);var o=a.i(56350),p=a.i(960398),q=a.i(82283),r=a.i(221728),s=a.i(811424),t=a.i(295191),u=a.i(26892),v=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let w=class extends u.W3mEmailOtpWidget{constructor(){super(...arguments),this.siwx=q.f.state.siwx,this.onOtpSubmit=async a=>{await this.siwx.confirmEmailOtp({code:a}),r.f.replace("SIWXSignMessage")},this.onOtpResend=async a=>{let b=p.f.getAccountData();if(!b?.caipAddress)throw Error("No account data found");await this.siwx.requestEmailOtp({email:a,account:b.caipAddress})}}connectedCallback(){this.siwx&&this.siwx instanceof t.ReownAuthentication||s.f.showError("ReownAuthentication is not initialized."),super.connectedCallback()}shouldSubmitOnOtpChange(){return this.otp.length===u.W3mEmailOtpWidget.OTP_LENGTH}};v([(0,o.f)()],w.prototype,"siwx",void 0),w=v([(0,e.f)("w3m-data-capture-otp-confirm-view")],w),a.s(["W3mDataCaptureOtpConfirmView",0,w],590255);var x=b,y=a.i(376527),z=a.i(112699);let A=f.m`
  .hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--wui-spacing-3xs);

    transition-property: margin, height;
    transition-duration: var(--wui-duration-md);
    transition-timing-function: var(--wui-ease-out-power-1);
    margin-top: -100px;

    &[data-state='loading'] {
      margin-top: 0px;
    }

    position: relative;
    &:after {
      content: '';
      position: absolute;
      bottom: 0;
      height: 252px;
      width: 360px;
      background: radial-gradient(
        96.11% 53.95% at 50% 51.28%,
        transparent 0%,
        color-mix(in srgb, var(--wui-color-bg-100) 5%, transparent) 49%,
        color-mix(in srgb, var(--wui-color-bg-100) 65%, transparent) 99.43%
      );
    }
  }

  .hero-main-icon {
    width: 176px;
    transition-property: background-color;
    transition-duration: var(--wui-duration-lg);
    transition-timing-function: var(--wui-ease-out-power-1);

    &[data-state='loading'] {
      width: 56px;
    }
  }

  .hero-row {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: var(--wui-spacing-3xs);
    flex-wrap: nowrap;
    min-width: fit-content;

    &:nth-child(1) {
      transform: translateX(-30px);
    }

    &:nth-child(2) {
      transform: translateX(30px);
    }

    &:nth-child(4) {
      transform: translateX(40px);
    }

    transition-property: height;
    transition-duration: var(--wui-duration-md);
    transition-timing-function: var(--wui-ease-out-power-1);
    height: 68px;

    &[data-state='loading'] {
      height: 0px;
    }
  }

  .hero-row-icon {
    opacity: 0.1;
    transition-property: opacity;
    transition-duration: var(--wui-duration-md);
    transition-timing-function: var(--wui-ease-out-power-1);

    &[data-state='loading'] {
      opacity: 0;
    }
  }
`;var B=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let C=class extends x.f{constructor(){super(...arguments),this.email=r.f.state.data?.email??p.f.getAccountData()?.user?.email??"",this.address=p.f.getAccountData()?.address??"",this.loading=!1,this.appName=q.f.state.metadata?.name??"AppKit",this.siwx=q.f.state.siwx,this.isRequired=Array.isArray(q.f.state.remoteFeatures?.emailCapture)&&q.f.state.remoteFeatures?.emailCapture.includes("required"),this.recentEmails=this.getRecentEmails()}connectedCallback(){this.siwx&&this.siwx instanceof t.ReownAuthentication||s.f.showError("ReownAuthentication is not initialized. Please contact support."),super.connectedCallback()}firstUpdated(){this.loading=!1,this.recentEmails=this.getRecentEmails(),this.email&&this.onSubmit()}render(){return c.c`
      <wui-flex flexDirection="column" .padding=${["3xs","m","m","m"]} gap="l">
        ${this.hero()} ${this.paragraph()} ${this.emailInput()} ${this.recentEmailsWidget()}
        ${this.footerActions()}
      </wui-flex>
    `}hero(){return c.c`
      <div class="hero" data-state=${this.loading?"loading":"default"}>
        ${this.heroRow(["id","mail","wallet","x","solana","qrCode"])}
        ${this.heroRow(["mail","farcaster","wallet","discord","mobile","qrCode"])}
        <div class="hero-row">
          ${this.heroIcon("github")} ${this.heroIcon("bank")}
          <wui-icon-box
            size="xl"
            iconSize="xxl"
            iconColor=${this.loading?"fg-100":"accent-100"}
            backgroundColor=${this.loading?"fg-100":"accent-100"}
            icon=${this.loading?"id":"user"}
            isOpaque
            class="hero-main-icon"
            data-state=${this.loading?"loading":"default"}
          >
          </wui-icon-box>
          ${this.heroIcon("id")} ${this.heroIcon("card")}
        </div>
        ${this.heroRow(["google","id","github","verify","apple","mobile"])}
      </div>
    `}heroRow(a){return c.c`
      <div class="hero-row" data-state=${this.loading?"loading":"default"}>
        ${a.map(this.heroIcon.bind(this))}
      </div>
    `}heroIcon(a){return c.c`
      <wui-icon-box
        size="xl"
        iconSize="xxl"
        iconColor="fg-100"
        backgroundColor="fg-100"
        icon=${a}
        data-state=${this.loading?"loading":"default"}
        isOpaque
        class="hero-row-icon"
      >
      </wui-icon-box>
    `}paragraph(){return this.loading?c.c`
        <wui-text variant="paragraph-400" color="fg-200" align="center"
          >We are verifying your account with email
          <wui-text variant="paragraph-600" color="accent-100">${this.email}</wui-text> and address
          <wui-text variant="paragraph-600" color="fg-100">
            ${z.f.getTruncateString({string:this.address,charsEnd:4,charsStart:4,truncate:"middle"})} </wui-text
          >, please wait a moment.</wui-text
        >
      `:this.isRequired?c.c`
        <wui-text variant="paragraph-600" color="fg-100" align="center">
          ${this.appName} requires your email for authentication.
        </wui-text>
      `:c.c`
      <wui-flex flexDirection="column" gap="xs" alignItems="center">
        <wui-text variant="paragraph-600" color="fg-100" align="center" size>
          ${this.appName} would like to collect your email.
        </wui-text>

        <wui-text variant="small-400" color="fg-200" align="center">
          Don't worry, it's optional&mdash;you can skip this step.
        </wui-text>
      </wui-flex>
    `}emailInput(){if(this.loading)return null;let a=a=>{"Enter"===a.key&&this.onSubmit()},b=a=>{this.email=a.detail};return c.c`
      <wui-flex flexDirection="column">
        <wui-email-input
          .value=${this.email}
          .disabled=${this.loading}
          @inputChange=${b}
          @keydown=${a}
        ></wui-email-input>

        <w3m-email-suffixes-widget
          .email=${this.email}
          @change=${b}
        ></w3m-email-suffixes-widget>
      </wui-flex>
    `}recentEmailsWidget(){if(0===this.recentEmails.length||this.loading)return null;let a=a=>{this.email=a.detail,this.onSubmit()};return c.c`
      <w3m-recent-emails-widget
        .emails=${this.recentEmails}
        @select=${a}
      ></w3m-recent-emails-widget>
    `}footerActions(){return c.c`
      <wui-flex flexDirection="row" fullWidth gap="s">
        ${this.isRequired?null:c.c`<wui-button
              size="lg"
              variant="neutral"
              fullWidth
              .disabled=${this.loading}
              @click=${this.onSkip.bind(this)}
              >Skip this step</wui-button
            >`}

        <wui-button
          size="lg"
          variant="main"
          type="submit"
          fullWidth
          .disabled=${!this.email||!this.isValidEmail(this.email)}
          .loading=${this.loading}
          @click=${this.onSubmit.bind(this)}
        >
          Continue
        </wui-button>
      </wui-flex>
    `}async onSubmit(){if(!(this.siwx instanceof t.ReownAuthentication))return void s.f.showError("ReownAuthentication is not initialized. Please contact support.");let a=p.f.getActiveCaipAddress();if(!a)throw Error("Account is not connected.");if(!this.isValidEmail(this.email))return void s.f.showError("Please provide a valid email.");try{this.loading=!0;let b=await this.siwx.requestEmailOtp({email:this.email,account:a});this.pushRecentEmail(this.email),null===b.uuid?r.f.replace("SIWXSignMessage"):r.f.replace("DataCaptureOtpConfirm",{email:this.email})}catch(a){s.f.showError("Failed to send email OTP"),this.loading=!1}}onSkip(){r.f.replace("SIWXSignMessage")}getRecentEmails(){let a=y.y.getItem(y.A.RECENT_EMAILS);return(a?a.split(","):[]).filter(this.isValidEmail.bind(this)).slice(0,3)}pushRecentEmail(a){let b=Array.from(new Set([a,...this.getRecentEmails()])).slice(0,3);y.y.setItem(y.A.RECENT_EMAILS,b.join(","))}isValidEmail(a){return/^\S+@\S+\.\S+$/u.test(a)}};C.styles=[A],B([(0,o.f)()],C.prototype,"email",void 0),B([(0,o.f)()],C.prototype,"address",void 0),B([(0,o.f)()],C.prototype,"loading",void 0),B([(0,o.f)()],C.prototype,"appName",void 0),B([(0,o.f)()],C.prototype,"siwx",void 0),B([(0,o.f)()],C.prototype,"isRequired",void 0),B([(0,o.f)()],C.prototype,"recentEmails",void 0),C=B([(0,e.f)("w3m-data-capture-view")],C),a.s(["W3mDataCaptureView",0,C],294120),a.i(1206),a.i(373050),a.i(590255),a.i(294120),a.s(["W3mDataCaptureOtpConfirmView",0,w,"W3mDataCaptureView",0,C,"W3mEmailSuffixesWidget",0,j,"W3mRecentEmailsWidget",0,n],818329)},26892,a=>{a.i(812207);var b,c=a.i(108285),d=a.i(654479);a.i(374576);var e=a.i(56350),f=a.i(149454),g=a.i(227302),h=a.i(221728),i=a.i(811424);a.i(404041);var j=a.i(645975);a.i(62238),a.i(210380),a.i(421147);var k=c,l=a.i(120119);a.i(73944);var m=a.i(459088),n=a.i(112699),o=c,p=a.i(162611);let q=p.m`
  :host {
    position: relative;
    display: inline-block;
  }

  input {
    width: 48px;
    height: 48px;
    background: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[4]};
    border: 1px solid ${({tokens:a})=>a.theme.borderPrimary};
    font-family: ${({fontFamily:a})=>a.regular};
    font-size: ${({textSize:a})=>a.large};
    line-height: 18px;
    letter-spacing: -0.16px;
    text-align: center;
    color: ${({tokens:a})=>a.theme.textPrimary};
    caret-color: ${({tokens:a})=>a.core.textAccentPrimary};
    transition:
      background-color ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      border-color ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]},
      box-shadow ${({durations:a})=>a.lg}
        ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color, border-color, box-shadow;
    box-sizing: border-box;
    -webkit-appearance: none;
    -moz-appearance: textfield;
    padding: ${({spacing:a})=>a[4]};
  }

  input::-webkit-outer-spin-button,
  input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  input[type='number'] {
    -moz-appearance: textfield;
  }

  input:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  input:focus-visible:enabled {
    background-color: transparent;
    border: 1px solid ${({tokens:a})=>a.theme.borderSecondary};
    box-shadow: 0px 0px 0px 4px ${({tokens:a})=>a.core.foregroundAccent040};
  }
`;var r=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let s=class extends o.f{constructor(){super(...arguments),this.disabled=!1,this.value=""}render(){return d.c`<input
      type="number"
      maxlength="1"
      inputmode="numeric"
      autofocus
      ?disabled=${this.disabled}
      value=${this.value}
    /> `}};s.styles=[m.e,m.j,q],r([(0,l.f)({type:Boolean})],s.prototype,"disabled",void 0),r([(0,l.f)({type:String})],s.prototype,"value",void 0),s=r([(0,j.f)("wui-input-numeric")],s);var t=a.i(315193);let u=t.m`
  :host {
    position: relative;
    display: block;
  }
`;var v=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let w=class extends k.f{constructor(){super(...arguments),this.length=6,this.otp="",this.values=Array.from({length:this.length}).map(()=>""),this.numerics=[],this.shouldInputBeEnabled=a=>this.values.slice(0,a).every(a=>""!==a),this.handleKeyDown=(a,b)=>{let c=a.target,d=this.getInputElement(c);if(!d)return;["ArrowLeft","ArrowRight","Shift","Delete"].includes(a.key)&&a.preventDefault();let e=d.selectionStart;switch(a.key){case"ArrowLeft":e&&d.setSelectionRange(e+1,e+1),this.focusInputField("prev",b);break;case"ArrowRight":case"Shift":this.focusInputField("next",b);break;case"Delete":case"Backspace":""===d.value?this.focusInputField("prev",b):this.updateInput(d,b,"")}},this.focusInputField=(a,b)=>{if("next"===a){let a=b+1;if(!this.shouldInputBeEnabled(a))return;let c=this.numerics[a<this.length?a:b],d=c?this.getInputElement(c):void 0;d&&(d.disabled=!1,d.focus())}if("prev"===a){let a=b-1,c=this.numerics[a>-1?a:b],d=c?this.getInputElement(c):void 0;d&&d.focus()}}}firstUpdated(){this.otp&&(this.values=this.otp.split(""));let a=this.shadowRoot?.querySelectorAll("wui-input-numeric");a&&(this.numerics=Array.from(a)),this.numerics[0]?.focus()}render(){return d.c`
      <wui-flex gap="1" data-testid="wui-otp-input">
        ${Array.from({length:this.length}).map((a,b)=>d.c`
            <wui-input-numeric
              @input=${a=>this.handleInput(a,b)}
              @click=${a=>this.selectInput(a)}
              @keydown=${a=>this.handleKeyDown(a,b)}
              .disabled=${!this.shouldInputBeEnabled(b)}
              .value=${this.values[b]||""}
            >
            </wui-input-numeric>
          `)}
      </wui-flex>
    `}updateInput(a,b,c){let d=this.numerics[b],e=a||(d?this.getInputElement(d):void 0);e&&(e.value=c,this.values=this.values.map((a,d)=>d===b?c:a))}selectInput(a){let b=a.target;if(b){let a=this.getInputElement(b);a?.select()}}handleInput(a,b){let c=a.target,d=this.getInputElement(c);if(d){let c=d.value;"insertFromPaste"===a.inputType?this.handlePaste(d,c,b):n.f.isNumber(c)&&a.data?(this.updateInput(d,b,a.data),this.focusInputField("next",b)):this.updateInput(d,b,"")}this.dispatchInputChangeEvent()}handlePaste(a,b,c){let d=b[0];if(d&&n.f.isNumber(d)){this.updateInput(a,c,d);let e=b.substring(1);if(c+1<this.length&&e.length){let a=this.numerics[c+1],b=a?this.getInputElement(a):void 0;b&&this.handlePaste(b,e,c+1)}else this.focusInputField("next",c)}else this.updateInput(a,c,"")}getInputElement(a){return a.shadowRoot?.querySelector("input")?a.shadowRoot.querySelector("input"):null}dispatchInputChangeEvent(){let a=this.values.join("");this.dispatchEvent(new CustomEvent("inputChange",{detail:a,bubbles:!0,composed:!0}))}};w.styles=[m.e,u],v([(0,l.f)({type:Number})],w.prototype,"length",void 0),v([(0,l.f)({type:String})],w.prototype,"otp",void 0),v([(0,e.f)()],w.prototype,"values",void 0),w=v([(0,j.f)("wui-otp")],w),a.i(249536);var x=a.i(810923);let y=t.m`
  wui-loading-spinner {
    margin: 9px auto;
  }

  .email-display,
  .email-display wui-text {
    max-width: 100%;
  }
`;var z=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let A=b=class extends c.f{firstUpdated(){this.startOTPTimeout()}disconnectedCallback(){clearTimeout(this.OTPTimeout)}constructor(){super(),this.loading=!1,this.timeoutTimeLeft=x.f.getTimeToNextEmailLogin(),this.error="",this.otp="",this.email=h.f.state.data?.email,this.authConnector=f.f.getAuthConnector()}render(){if(!this.email)throw Error("w3m-email-otp-widget: No email provided");let a=!!this.timeoutTimeLeft,b=this.getFooterLabels(a);return d.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        .padding=${["4","0","4","0"]}
        gap="4"
      >
        <wui-flex
          class="email-display"
          flexDirection="column"
          alignItems="center"
          .padding=${["0","5","0","5"]}
        >
          <wui-text variant="md-regular" color="primary" align="center">
            Enter the code we sent to
          </wui-text>
          <wui-text variant="md-medium" color="primary" lineClamp="1" align="center">
            ${this.email}
          </wui-text>
        </wui-flex>

        <wui-text variant="sm-regular" color="secondary">The code expires in 20 minutes</wui-text>

        ${this.loading?d.c`<wui-loading-spinner size="xl" color="accent-primary"></wui-loading-spinner>`:d.c` <wui-flex flexDirection="column" alignItems="center" gap="2">
              <wui-otp
                dissabled
                length="6"
                @inputChange=${this.onOtpInputChange.bind(this)}
                .otp=${this.otp}
              ></wui-otp>
              ${this.error?d.c`
                    <wui-text variant="sm-regular" align="center" color="error">
                      ${this.error}. Try Again
                    </wui-text>
                  `:null}
            </wui-flex>`}

        <wui-flex alignItems="center" gap="2">
          <wui-text variant="sm-regular" color="secondary">${b.title}</wui-text>
          <wui-link @click=${this.onResendCode.bind(this)} .disabled=${a}>
            ${b.action}
          </wui-link>
        </wui-flex>
      </wui-flex>
    `}startOTPTimeout(){this.timeoutTimeLeft=x.f.getTimeToNextEmailLogin(),this.OTPTimeout=setInterval(()=>{this.timeoutTimeLeft>0?this.timeoutTimeLeft=x.f.getTimeToNextEmailLogin():clearInterval(this.OTPTimeout)},1e3)}async onOtpInputChange(a){try{!this.loading&&(this.otp=a.detail,this.shouldSubmitOnOtpChange()&&(this.loading=!0,await this.onOtpSubmit?.(this.otp)))}catch(a){this.error=g.f.parseError(a),this.loading=!1}}async onResendCode(){try{if(this.onOtpResend){if(!this.loading&&!this.timeoutTimeLeft){if(this.error="",this.otp="",!f.f.getAuthConnector()||!this.email)throw Error("w3m-email-otp-widget: Unable to resend email");this.loading=!0,await this.onOtpResend(this.email),this.startOTPTimeout(),i.f.showSuccess("Code email resent")}}else this.onStartOver&&this.onStartOver()}catch(a){i.f.showError(a)}finally{this.loading=!1}}getFooterLabels(a){return this.onStartOver?{title:"Something wrong?",action:`Try again ${a?`in ${this.timeoutTimeLeft}s`:""}`}:{title:"Didn't receive it?",action:`Resend ${a?`in ${this.timeoutTimeLeft}s`:"Code"}`}}shouldSubmitOnOtpChange(){return this.authConnector&&this.otp.length===b.OTP_LENGTH}};A.OTP_LENGTH=6,A.styles=y,z([(0,e.f)()],A.prototype,"loading",void 0),z([(0,e.f)()],A.prototype,"timeoutTimeLeft",void 0),z([(0,e.f)()],A.prototype,"error",void 0),A=b=z([(0,j.f)("w3m-email-otp-widget")],A),a.s(["W3mEmailOtpWidget",0,A],26892)}]);})()