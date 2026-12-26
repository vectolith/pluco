(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,986565,a=>{var b=a.i(960398),c=a.i(971080),d=a.i(227302),e=a.i(653157),f=a.i(803468),g=a.i(82283),h=a.i(221728),i=a.i(218454),j=a.i(811424);a.i(404041);var k=a.i(645975),l=a.i(26892);let m=class extends l.W3mEmailOtpWidget{constructor(){super(...arguments),this.onOtpSubmit=async a=>{try{if(this.authConnector){let d=b.f.state.activeChain,k=c.f.getConnections(d),l=g.f.state.remoteFeatures?.multiWallet,m=k.length>0;if(await this.authConnector.provider.connectOtp({otp:a}),e.f.sendEvent({type:"track",event:"EMAIL_VERIFICATION_CODE_PASS"}),d)await c.f.connectExternal(this.authConnector,d);else throw Error("Active chain is not set on ChainController");if(g.f.state.remoteFeatures?.emailCapture)return;if(g.f.state.siwx){await i.f.isAuthenticated()&&f.f.close();return}if(m&&l){h.f.replace("ProfileWallets"),j.f.showSuccess("New Wallet Added");return}f.f.close()}}catch(a){throw e.f.sendEvent({type:"track",event:"EMAIL_VERIFICATION_CODE_FAIL",properties:{message:d.f.parseError(a)}}),a}},this.onOtpResend=async a=>{this.authConnector&&(await this.authConnector.provider.connectEmail({email:a}),e.f.sendEvent({type:"track",event:"EMAIL_VERIFICATION_CODE_SENT"}))}}};m=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,k.f)("w3m-email-verify-otp-view")],m),a.s(["W3mEmailVerifyOtpView",0,m],349468),a.i(812207);var n=a.i(108285),o=a.i(654479);a.i(374576);var p=a.i(56350),q=a.i(149454);a.i(62238),a.i(746650),a.i(210380),a.i(249536);var r=a.i(162611);let s=r.m`
  wui-icon-box {
    height: ${({spacing:a})=>a["16"]};
    width: ${({spacing:a})=>a["16"]};
  }
`;var t=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let u=class extends n.f{constructor(){super(),this.email=h.f.state.data?.email,this.authConnector=q.f.getAuthConnector(),this.loading=!1,this.listenForDeviceApproval()}render(){if(!this.email)throw Error("w3m-email-verify-device-view: No email provided");if(!this.authConnector)throw Error("w3m-email-verify-device-view: No auth connector provided");return o.c`
      <wui-flex
        flexDirection="column"
        alignItems="center"
        .padding=${["6","3","6","3"]}
        gap="4"
      >
        <wui-icon-box size="xl" color="accent-primary" icon="sealCheck"></wui-icon-box>

        <wui-flex flexDirection="column" alignItems="center" gap="3">
          <wui-flex flexDirection="column" alignItems="center">
            <wui-text variant="md-regular" color="primary">
              Approve the login link we sent to
            </wui-text>
            <wui-text variant="md-regular" color="primary"><b>${this.email}</b></wui-text>
          </wui-flex>

          <wui-text variant="sm-regular" color="secondary" align="center">
            The code expires in 20 minutes
          </wui-text>

          <wui-flex alignItems="center" id="w3m-resend-section" gap="2">
            <wui-text variant="sm-regular" color="primary" align="center">
              Didn't receive it?
            </wui-text>
            <wui-link @click=${this.onResendCode.bind(this)} .disabled=${this.loading}>
              Resend email
            </wui-link>
          </wui-flex>
        </wui-flex>
      </wui-flex>
    `}async listenForDeviceApproval(){if(this.authConnector)try{await this.authConnector.provider.connectDevice(),e.f.sendEvent({type:"track",event:"DEVICE_REGISTERED_FOR_EMAIL"}),e.f.sendEvent({type:"track",event:"EMAIL_VERIFICATION_CODE_SENT"}),h.f.replace("EmailVerifyOtp",{email:this.email})}catch(a){h.f.goBack()}}async onResendCode(){try{if(!this.loading){if(!this.authConnector||!this.email)throw Error("w3m-email-login-widget: Unable to resend email");this.loading=!0,await this.authConnector.provider.connectEmail({email:this.email}),this.listenForDeviceApproval(),j.f.showSuccess("Code email resent")}}catch(a){j.f.showError(a)}finally{this.loading=!1}}};u.styles=s,t([(0,p.f)()],u.prototype,"loading",void 0),u=t([(0,k.f)("w3m-email-verify-device-view")],u),a.s(["W3mEmailVerifyDeviceView",0,u],639385);var v=n;a.i(684326);var w=a.i(765090);a.i(534420),a.i(39299);var x=a.i(315193);let y=x.m`
  wui-email-input {
    width: 100%;
  }

  form {
    width: 100%;
    display: block;
    position: relative;
  }
`;var z=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let A=class extends v.f{constructor(){super(...arguments),this.formRef=(0,w.J)(),this.initialEmail=h.f.state.data?.email??"",this.redirectView=h.f.state.data?.redirectView,this.email="",this.loading=!1}firstUpdated(){this.formRef.value?.addEventListener("keydown",a=>{"Enter"===a.key&&this.onSubmitEmail(a)})}render(){return o.c`
      <wui-flex flexDirection="column" padding="4" gap="4">
        <form ${(0,w.C)(this.formRef)} @submit=${this.onSubmitEmail.bind(this)}>
          <wui-email-input
            value=${this.initialEmail}
            .disabled=${this.loading}
            @inputChange=${this.onEmailInputChange.bind(this)}
          >
          </wui-email-input>
          <input type="submit" hidden />
        </form>
        ${this.buttonsTemplate()}
      </wui-flex>
    `}onEmailInputChange(a){this.email=a.detail}async onSubmitEmail(a){try{if(this.loading)return;this.loading=!0,a.preventDefault();let b=q.f.getAuthConnector();if(!b)throw Error("w3m-update-email-wallet: Auth connector not found");let c=await b.provider.updateEmail({email:this.email});e.f.sendEvent({type:"track",event:"EMAIL_EDIT"}),"VERIFY_SECONDARY_OTP"===c.action?h.f.push("UpdateEmailSecondaryOtp",{email:this.initialEmail,newEmail:this.email,redirectView:this.redirectView}):h.f.push("UpdateEmailPrimaryOtp",{email:this.initialEmail,newEmail:this.email,redirectView:this.redirectView})}catch(a){j.f.showError(a),this.loading=!1}}buttonsTemplate(){let a=!this.loading&&this.email.length>3&&this.email!==this.initialEmail;return this.redirectView?o.c`
      <wui-flex gap="3">
        <wui-button size="md" variant="neutral" fullWidth @click=${h.f.goBack}>
          Cancel
        </wui-button>

        <wui-button
          size="md"
          variant="accent-primary"
          fullWidth
          @click=${this.onSubmitEmail.bind(this)}
          .disabled=${!a}
          .loading=${this.loading}
        >
          Save
        </wui-button>
      </wui-flex>
    `:o.c`
        <wui-button
          size="md"
          variant="accent-primary"
          fullWidth
          @click=${this.onSubmitEmail.bind(this)}
          .disabled=${!a}
          .loading=${this.loading}
        >
          Save
        </wui-button>
      `}};A.styles=y,z([(0,p.f)()],A.prototype,"email",void 0),z([(0,p.f)()],A.prototype,"loading",void 0),A=z([(0,k.f)("w3m-update-email-wallet-view")],A),a.s(["W3mUpdateEmailWalletView",0,A],168265);var B=l;let C=class extends B.W3mEmailOtpWidget{constructor(){super(),this.email=h.f.state.data?.email,this.onOtpSubmit=async a=>{try{this.authConnector&&(await this.authConnector.provider.updateEmailPrimaryOtp({otp:a}),e.f.sendEvent({type:"track",event:"EMAIL_VERIFICATION_CODE_PASS"}),h.f.replace("UpdateEmailSecondaryOtp",h.f.state.data))}catch(a){throw e.f.sendEvent({type:"track",event:"EMAIL_VERIFICATION_CODE_FAIL",properties:{message:d.f.parseError(a)}}),a}},this.onStartOver=()=>{h.f.replace("UpdateEmailWallet",h.f.state.data)}}};C=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,k.f)("w3m-update-email-primary-otp-view")],C),a.s(["W3mUpdateEmailPrimaryOtpView",0,C],282746);var D=l;let E=class extends D.W3mEmailOtpWidget{constructor(){super(),this.email=h.f.state.data?.newEmail,this.redirectView=h.f.state.data?.redirectView,this.onOtpSubmit=async a=>{try{this.authConnector&&(await this.authConnector.provider.updateEmailSecondaryOtp({otp:a}),e.f.sendEvent({type:"track",event:"EMAIL_VERIFICATION_CODE_PASS"}),this.redirectView&&h.f.reset(this.redirectView))}catch(a){throw e.f.sendEvent({type:"track",event:"EMAIL_VERIFICATION_CODE_FAIL",properties:{message:d.f.parseError(a)}}),a}},this.onStartOver=()=>{h.f.replace("UpdateEmailWallet",h.f.state.data)}}};E=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g}([(0,k.f)("w3m-update-email-secondary-otp-view")],E),a.s(["W3mUpdateEmailSecondaryOtpView",0,E],534349);var F=n,G=a.i(401564),H=a.i(16555),I=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let J=class extends F.f{constructor(){super(),this.authConnector=q.f.getAuthConnector(),this.isEmailEnabled=g.f.state.remoteFeatures?.email,this.isAuthEnabled=this.checkIfAuthEnabled(q.f.state.connectors),this.connectors=q.f.state.connectors,q.f.subscribeKey("connectors",a=>{this.connectors=a,this.isAuthEnabled=this.checkIfAuthEnabled(this.connectors)})}render(){if(!this.isEmailEnabled)throw Error("w3m-email-login-view: Email is not enabled");if(!this.isAuthEnabled)throw Error("w3m-email-login-view: No auth connector provided");return o.c`<wui-flex flexDirection="column" .padding=${["1","3","3","3"]} gap="4">
      <w3m-email-login-widget></w3m-email-login-widget>
    </wui-flex> `}checkIfAuthEnabled(a){let b=a.filter(a=>a.type===H.f.CONNECTOR_TYPE_AUTH).map(a=>a.chain);return G.f.AUTH_CONNECTOR_SUPPORTED_CHAINS.some(a=>b.includes(a))}};I([(0,p.f)()],J.prototype,"connectors",void 0),J=I([(0,k.f)("w3m-email-login-view")],J),a.s(["W3mEmailLoginView",0,J],863611),a.i(349468),a.i(639385),a.i(168265),a.i(282746),a.i(534349),a.i(863611),a.s(["W3mEmailLoginView",0,J,"W3mEmailOtpWidget",()=>l.W3mEmailOtpWidget,"W3mEmailVerifyDeviceView",0,u,"W3mEmailVerifyOtpView",0,m,"W3mUpdateEmailPrimaryOtpView",0,C,"W3mUpdateEmailSecondaryOtpView",0,E,"W3mUpdateEmailWalletView",0,A],986565)},26892,a=>{a.i(812207);var b,c=a.i(108285),d=a.i(654479);a.i(374576);var e=a.i(56350),f=a.i(149454),g=a.i(227302),h=a.i(221728),i=a.i(811424);a.i(404041);var j=a.i(645975);a.i(62238),a.i(210380),a.i(421147);var k=c,l=a.i(120119);a.i(73944);var m=a.i(459088),n=a.i(112699),o=c,p=a.i(162611);let q=p.m`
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