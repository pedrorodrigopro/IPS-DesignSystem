import{j as e}from"./jsx-runtime-D_zvdyIk.js";import{r}from"./index-DhMLlvMY.js";import{D as f,B as c}from"./booking_engine_preferences_side_panel-BVptn-Q0.js";import{N as d}from"./navbar-CtjUOLH1.js";import{B as m}from"./button-CZ01thgQ.js";import"./_commonjsHelpers-CqkleIqs.js";import"./side_panel-BpkywXw5.js";import"./index-Dd5QUkq_.js";import"./header-CoQXVZSU.js";import"./icon-Do_PrHCp.js";import"./divider-CKitOyrn.js";import"./switch-CzqtCaZJ.js";import"./toggle-CmJvZA_K.js";import"./actions-8j5FeXd4.js";import"./tooltip-CfgRuyaf.js";import"./index-2UU9FgV2.js";import"./index-D7lG0nq1.js";import"./avatar-DzCkQh3P.js";const I={title:"Side Panels/Booking Engine Preferences",parameters:{layout:"fullscreen",viewport:{defaultViewport:"screen1440"},docs:{description:{component:"Booking Module preferences side panel. Width: 400px. Built on the IPS SidePanel: Header + close icon button, Calendar section (Switch: Show work week, Show misalignments), Divider, Bookings visibility in Workforce views (Toggle: Current zoom | All, with an info note), sticky footer with Done. Every change is applied straight away through `onChange` (no Apply button); Done, the close icon, the backdrop and ESC close the panel."}}}},n=()=>{const[l,t]=r.useState(!0),[o,p]=r.useState(f);return e.jsxs("div",{style:{display:"flex",height:"100vh",background:"var(--palette-neutral-2)"},children:[e.jsx(d,{activeId:"booking"}),e.jsxs("div",{style:{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12},children:[e.jsx("p",{style:{fontFamily:"var(--font-family)",fontSize:14,color:"var(--palette-blue-2)"},children:"Booking Module preferences side panel"}),e.jsxs("p",{style:{fontFamily:"var(--font-family)",fontSize:12,color:"var(--palette-blue-2)"},children:["Work week: ",o.showWorkWeek?"on":"off"," · Misalignments: ",o.showMisalignments?"on":"off"," · Workforce bookings: ",o.bookingsVisibility]}),e.jsx(m,{kind:"secondary",size:"regular",onClick:()=>t(!0),children:"Open preferences"})]}),e.jsx(c,{open:l,onClose:()=>t(!1),preferences:o,onChange:p})]})};n.__docgenInfo={description:"",methods:[],displayName:"Default"};var i,s,a;n.parameters={...n.parameters,docs:{...(i=n.parameters)==null?void 0:i.docs,source:{originalSource:`() => {
  const [open, setOpen] = useState(true);
  const [prefs, setPrefs] = useState<BookingEnginePreferences>(DEFAULT_BOOKING_ENGINE_PREFERENCES);
  return <div style={{
    display: "flex",
    height: "100vh",
    background: "var(--palette-neutral-2)"
  }}>
      <Navbar activeId="booking" />
      <div style={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 12
    }}>
        <p style={{
        fontFamily: "var(--font-family)",
        fontSize: 14,
        color: "var(--palette-blue-2)"
      }}>
          Booking Module preferences side panel
        </p>
        <p style={{
        fontFamily: "var(--font-family)",
        fontSize: 12,
        color: "var(--palette-blue-2)"
      }}>
          Work week: {prefs.showWorkWeek ? "on" : "off"} · Misalignments: {prefs.showMisalignments ? "on" : "off"} · Workforce bookings: {prefs.bookingsVisibility}
        </p>
        <Button kind="secondary" size="regular" onClick={() => setOpen(true)}>Open preferences</Button>
      </div>
      <BookingEnginePreferencesSidePanel open={open} onClose={() => setOpen(false)} preferences={prefs} onChange={setPrefs} />
    </div>;
}`,...(a=(s=n.parameters)==null?void 0:s.docs)==null?void 0:a.source}}};const W=["Default"];export{n as Default,W as __namedExportsOrder,I as default};
