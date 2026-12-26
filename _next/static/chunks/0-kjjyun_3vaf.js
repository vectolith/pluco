(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,707876,a=>{"use strict";a.i(812207);var b=a.i(108285),c=a.i(654479);a.i(374576);var d=a.i(56350);a.i(234051);var e=a.i(829389),f=a.i(436220),g=a.i(960398),h=a.i(227302),i=a.i(221728),j=a.i(811424),k=a.i(639403),l=a.i(564126);a.i(404041);var m=a.i(112699),n=a.i(645975),o=b,p=a.i(120119);a.i(852634),a.i(864380),a.i(839009),a.i(73944);var q=a.i(459088),r=a.i(162611);let s=r.m`
  button {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({spacing:a})=>a[4]};
    background-color: ${({tokens:a})=>a.theme.foregroundPrimary};
    border-radius: ${({borderRadius:a})=>a[3]};
    border: none;
    padding: ${({spacing:a})=>a[3]};
    transition: background-color ${({durations:a})=>a.lg}
      ${({easings:a})=>a["ease-out-power-2"]};
    will-change: background-color;
  }

  /* -- Hover & Active states ----------------------------------------------------------- */
  button:hover:enabled,
  button:active:enabled {
    background-color: ${({tokens:a})=>a.theme.foregroundSecondary};
  }

  wui-text {
    flex: 1;
    color: ${({tokens:a})=>a.theme.textSecondary};
  }

  wui-flex {
    width: auto;
    display: flex;
    align-items: center;
    gap: ${({spacing:a})=>a["01"]};
  }

  wui-icon {
    color: ${({tokens:a})=>a.theme.iconDefault};
  }

  .network-icon {
    position: relative;
    width: 20px;
    height: 20px;
    border-radius: ${({borderRadius:a})=>a[4]};
    overflow: hidden;
    margin-left: -8px;
  }

  .network-icon:first-child {
    margin-left: 0px;
  }

  .network-icon:after {
    position: absolute;
    inset: 0;
    content: '';
    display: block;
    height: 100%;
    width: 100%;
    border-radius: ${({borderRadius:a})=>a[4]};
    box-shadow: inset 0 0 0 1px ${({tokens:a})=>a.core.glass010};
  }
`;var t=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let u=class extends o.f{constructor(){super(...arguments),this.networkImages=[""],this.text=""}render(){return c.c`
      <button>
        <wui-text variant="md-regular" color="inherit">${this.text}</wui-text>
        <wui-flex>
          ${this.networksTemplate()}
          <wui-icon name="chevronRight" size="sm" color="inherit"></wui-icon>
        </wui-flex>
      </button>
    `}networksTemplate(){let a=this.networkImages.slice(0,5);return c.c` <wui-flex class="networks">
      ${a?.map(a=>c.c` <wui-flex class="network-icon"> <wui-image src=${a}></wui-image> </wui-flex>`)}
    </wui-flex>`}};u.styles=[q.e,q.j,s],t([(0,p.f)({type:Array})],u.prototype,"networkImages",void 0),t([(0,p.f)()],u.prototype,"text",void 0),u=t([(0,n.f)("wui-compatible-network")],u),a.i(62238),a.i(732965),a.i(249536);var v=a.i(979484);let w=r.m`
  wui-compatible-network {
    margin-top: ${({spacing:a})=>a["4"]};
    width: 100%;
  }

  wui-qr-code {
    width: unset !important;
    height: unset !important;
  }

  wui-icon {
    align-items: normal;
  }
`;var x=function(a,b,c,d){var e,f=arguments.length,g=f<3?b:null===d?d=Object.getOwnPropertyDescriptor(b,c):d;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)g=Reflect.decorate(a,b,c,d);else for(var h=a.length-1;h>=0;h--)(e=a[h])&&(g=(f<3?e(g):f>3?e(b,c,g):e(b,c))||g);return f>3&&g&&Object.defineProperty(b,c,g),g};let y=class extends b.f{constructor(){super(),this.unsubscribe=[],this.address=g.f.getAccountData()?.address,this.profileName=g.f.getAccountData()?.profileName,this.network=g.f.state.activeCaipNetwork,this.unsubscribe.push(g.f.subscribeChainProp("accountState",a=>{a?(this.address=a.address,this.profileName=a.profileName):j.f.showError("Account not found")}),g.f.subscribeKey("activeCaipNetwork",a=>{a?.id&&(this.network=a)}))}disconnectedCallback(){this.unsubscribe.forEach(a=>a())}render(){if(!this.address)throw Error("w3m-wallet-receive-view: No account provided");let a=f.f.getNetworkImage(this.network);return c.c` <wui-flex
      flexDirection="column"
      .padding=${["0","4","4","4"]}
      alignItems="center"
    >
      <wui-chip-button
        data-testid="receive-address-copy-button"
        @click=${this.onCopyClick.bind(this)}
        text=${m.f.getTruncateString({string:this.profileName||this.address||"",charsStart:this.profileName?18:4,charsEnd:4*!this.profileName,truncate:this.profileName?"end":"middle"})}
        icon="copy"
        size="sm"
        imageSrc=${a||""}
        variant="gray"
      ></wui-chip-button>
      <wui-flex
        flexDirection="column"
        .padding=${["4","0","0","0"]}
        alignItems="center"
        gap="4"
      >
        <wui-qr-code
          size=${232}
          theme=${k.f.state.themeMode}
          uri=${this.address}
          ?arenaClear=${!0}
          color=${(0,e.f)(k.f.state.themeVariables["--apkt-qr-color"]??k.f.state.themeVariables["--w3m-qr-color"])}
          data-testid="wui-qr-code"
        ></wui-qr-code>
        <wui-text variant="lg-regular" color="primary" align="center">
          Copy your address or scan this QR code
        </wui-text>
        <wui-button @click=${this.onCopyClick.bind(this)} size="sm" variant="neutral-secondary">
          <wui-icon slot="iconLeft" size="sm" color="inherit" name="copy"></wui-icon>
          <wui-text variant="md-regular" color="inherit">Copy address</wui-text>
        </wui-button>
      </wui-flex>
      ${this.networkTemplate()}
    </wui-flex>`}networkTemplate(){let a=g.f.getAllRequestedCaipNetworks(),b=g.f.checkIfSmartAccountEnabled(),d=g.f.state.activeCaipNetwork,e=a.filter(a=>a?.chainNamespace===d?.chainNamespace);if((0,l.P)(d?.chainNamespace)===v.P.ACCOUNT_TYPES.SMART_ACCOUNT&&b)return d?c.c`<wui-compatible-network
        @click=${this.onReceiveClick.bind(this)}
        text="Only receive assets on this network"
        .networkImages=${[f.f.getNetworkImage(d)??""]}
      ></wui-compatible-network>`:null;let h=(e?.filter(a=>a?.assets?.imageId)?.slice(0,5)).map(f.f.getNetworkImage).filter(Boolean);return c.c`<wui-compatible-network
      @click=${this.onReceiveClick.bind(this)}
      text="Only receive assets on these networks"
      .networkImages=${h}
    ></wui-compatible-network>`}onReceiveClick(){i.f.push("WalletCompatibleNetworks")}onCopyClick(){try{this.address&&(h.f.copyToClopboard(this.address),j.f.showSuccess("Address copied"))}catch{j.f.showError("Failed to copy")}}};y.styles=w,x([(0,d.f)()],y.prototype,"address",void 0),x([(0,d.f)()],y.prototype,"profileName",void 0),x([(0,d.f)()],y.prototype,"network",void 0),y=x([(0,n.f)("w3m-wallet-receive-view")],y),a.s(["W3mWalletReceiveView",0,y],847751),a.i(847751),a.s(["W3mWalletReceiveView",0,y],707876)}]);