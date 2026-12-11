import{j as e}from"./jsx-runtime-D_zvdyIk.js";import{r as n}from"./index-DhMLlvMY.js";import{D as S,a as K,b as Y,c as q,d as J,e as Q,f as de}from"./dropdown-DzHBWS3l.js";import"./_commonjsHelpers-CqkleIqs.js";import"./index-Dd5QUkq_.js";import"./avatar-DzCkQh3P.js";import"./icon-Do_PrHCp.js";const he={title:"Components/Dropdown",parameters:{design:{type:"figma",url:"https://www.figma.com/design/adFvaOeh8E3AKLFKRjYD3r?node-id=1671-37903"},layout:"centered"}},U=[{id:"1",label:"Action"},{id:"2",label:"Action"},{id:"3",label:"Action"},{id:"4",label:"Action"},{id:"5",label:"Action"}],X=[{id:"1",label:"Selection",subLabel:"Info"},{id:"2",label:"Selection",subLabel:"Info"},{id:"3",label:"Selection"},{id:"4",label:"Selection"}],Z=[{id:"open",label:"Open"},{id:"draft",label:"Draft"},{id:"closed",label:"Closed"}],$=["booking","role","engagement","profile","search","calendar","workflow","marketplace","reports","insights","history","notifications","edit","save","share","open","tag","note","refresh","sort","merge","split","move","remove"],ee=[{id:"default",label:"Default",color:"#FFB3B3"},{id:"hard",label:"Hard",color:"#A8C5F5"},{id:"soft",label:"Soft",color:"#F5A8F0"},{id:"holidays",label:"Holidays",color:"#A8F5C5"}],te=[{id:"group",name:"Group booking",subLabel:"150 users as a result from filters",isGroup:!0},{id:"cp",name:"Charlie Parker",subLabel:"paul.trent@email.com",initials:"PT"},{id:"sp",name:"Steve Pauster",subLabel:"steve.pauster@email.com",initials:"SP"},{id:"lp",name:"Laura Pau",subLabel:"laura.pau@email.com",initials:"LP"}],s=()=>e.jsx(S,{items:U,onSelect:t=>console.log("selected",t)}),i=()=>e.jsx("div",{style:{width:260},children:e.jsx(S,{items:[{id:"show",icon:"shown",label:"Show all bookings from this Workforce Member"},{id:"hide",icon:"hidden",label:"Hide all bookings from this Workforce Member"}],onSelect:t=>console.log("selected",t)})}),l=()=>e.jsx(S,{items:[{id:"1",label:"Action",subLabel:"Info"},{id:"2",label:"Action",subLabel:"Info"},{id:"3",label:"Action",subLabel:"Info"}],onSelect:t=>console.log("selected",t)}),r=()=>{const[t,o]=n.useState("1");return e.jsx(K,{items:X,selectedId:t,onSelect:o})},a=()=>{const[t,o]=n.useState([]);return e.jsx(Y,{items:Z,selectedIds:t,onSelectionChange:o})},c=()=>{const[t,o]=n.useState("booking");return e.jsx(q,{icons:$,selectedIcon:t,onSelect:o})},d=()=>{const[t,o]=n.useState("default");return e.jsx(J,{items:ee,selectedId:t,onSelect:o})},m=()=>{const[t,o]=n.useState();return e.jsx(Q,{items:te,selectedId:t,onSelect:o})},p=()=>e.jsx(de,{results:[{id:"1",type:"profile",label:"Ruby Alpha",matchedPart:"Ruby",subLabel:"ruby.alpha@profinda.com",onOpen:()=>{}},{id:"2",type:"engagement",label:"Ruby banking audit",matchedPart:"Ruby",subLabel:"01 Mar 2024",onOpen:()=>{}},{id:"3",type:"role",label:"Ruby developer",matchedPart:"Ruby",subLabel:"01 Mar 2024",onOpen:()=>{}},{id:"4",type:"search",label:"Ruby developer",matchedPart:"Ruby"}],onSelect:t=>console.log("selected",t),onSeeAll:()=>console.log("see all")}),u=()=>{const[t,o]=n.useState("1"),[oe,ne]=n.useState([]),[se,ie]=n.useState("booking"),[le,re]=n.useState("default"),[ae,ce]=n.useState();return e.jsxs("div",{style:{display:"flex",gap:24,flexWrap:"wrap",alignItems:"flex-start",padding:24},children:[e.jsxs("div",{children:[e.jsx("div",{style:{fontFamily:"Mulish, sans-serif",fontSize:11,color:"#8F9ED1",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8},children:"Actions"}),e.jsx(S,{items:U,onSelect:()=>{}})]}),e.jsxs("div",{children:[e.jsx("div",{style:{fontFamily:"Mulish, sans-serif",fontSize:11,color:"#8F9ED1",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8},children:"Selection"}),e.jsx(K,{items:X,selectedId:t,onSelect:o})]}),e.jsxs("div",{children:[e.jsx("div",{style:{fontFamily:"Mulish, sans-serif",fontSize:11,color:"#8F9ED1",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8},children:"Multi-selection"}),e.jsx(Y,{items:Z,selectedIds:oe,onSelectionChange:ne})]}),e.jsxs("div",{children:[e.jsx("div",{style:{fontFamily:"Mulish, sans-serif",fontSize:11,color:"#8F9ED1",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8},children:"Icons"}),e.jsx(q,{icons:$,selectedIcon:se,onSelect:ie})]}),e.jsxs("div",{children:[e.jsx("div",{style:{fontFamily:"Mulish, sans-serif",fontSize:11,color:"#8F9ED1",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8},children:"Booking Category"}),e.jsx(J,{items:ee,selectedId:le,onSelect:re})]}),e.jsxs("div",{children:[e.jsx("div",{style:{fontFamily:"Mulish, sans-serif",fontSize:11,color:"#8F9ED1",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8},children:"Workforce Member"}),e.jsx(Q,{items:te,selectedId:ae,onSelect:ce})]})]})};s.__docgenInfo={description:"",methods:[],displayName:"Actions"};i.__docgenInfo={description:"",methods:[],displayName:"ActionsWithIcons"};l.__docgenInfo={description:"",methods:[],displayName:"ActionsDoubleLine"};r.__docgenInfo={description:"",methods:[],displayName:"Selection"};a.__docgenInfo={description:"",methods:[],displayName:"MultiSelection"};c.__docgenInfo={description:"",methods:[],displayName:"Icons"};d.__docgenInfo={description:"",methods:[],displayName:"BookingCategory"};m.__docgenInfo={description:"",methods:[],displayName:"WorkforceMember"};p.__docgenInfo={description:"",methods:[],displayName:"Typeahead"};u.__docgenInfo={description:"",methods:[],displayName:"AllVariants"};var g,f,b;s.parameters={...s.parameters,docs:{...(g=s.parameters)==null?void 0:g.docs,source:{originalSource:'() => <DropdownActions items={actionItems} onSelect={id => console.log("selected", id)} />',...(b=(f=s.parameters)==null?void 0:f.docs)==null?void 0:b.source}}};var h,y,I;i.parameters={...i.parameters,docs:{...(h=i.parameters)==null?void 0:h.docs,source:{originalSource:`() => <div style={{
  width: 260
}}>
    <DropdownActions items={[{
    id: "show",
    icon: "shown",
    label: "Show all bookings from this Workforce Member"
  }, {
    id: "hide",
    icon: "hidden",
    label: "Hide all bookings from this Workforce Member"
  }]} onSelect={id => console.log("selected", id)} />
  </div>`,...(I=(y=i.parameters)==null?void 0:y.docs)==null?void 0:I.source}}};var v,x,w;l.parameters={...l.parameters,docs:{...(v=l.parameters)==null?void 0:v.docs,source:{originalSource:`() => <DropdownActions items={[{
  id: "1",
  label: "Action",
  subLabel: "Info"
}, {
  id: "2",
  label: "Action",
  subLabel: "Info"
}, {
  id: "3",
  label: "Action",
  subLabel: "Info"
}]} onSelect={id => console.log("selected", id)} />`,...(w=(x=l.parameters)==null?void 0:x.docs)==null?void 0:w.source}}};var D,M,A;r.parameters={...r.parameters,docs:{...(D=r.parameters)==null?void 0:D.docs,source:{originalSource:`() => {
  const [selected, setSelected] = useState("1");
  return <DropdownSelection items={selectionItems} selectedId={selected} onSelect={setSelected} />;
}`,...(A=(M=r.parameters)==null?void 0:M.docs)==null?void 0:A.source}}};var k,j,F;a.parameters={...a.parameters,docs:{...(k=a.parameters)==null?void 0:k.docs,source:{originalSource:`() => {
  const [selected, setSelected] = useState<string[]>([]);
  return <DropdownMultiSelection items={multiItems} selectedIds={selected} onSelectionChange={setSelected} />;
}`,...(F=(j=a.parameters)==null?void 0:j.docs)==null?void 0:F.source}}};var W,L,C;c.parameters={...c.parameters,docs:{...(W=c.parameters)==null?void 0:W.docs,source:{originalSource:`() => {
  const [selected, setSelected] = useState<IconName | undefined>("booking");
  return <DropdownIcons icons={iconNames} selectedIcon={selected} onSelect={setSelected} />;
}`,...(C=(L=c.parameters)==null?void 0:L.docs)==null?void 0:C.source}}};var _,B,R;d.parameters={...d.parameters,docs:{...(_=d.parameters)==null?void 0:_.docs,source:{originalSource:`() => {
  const [selected, setSelected] = useState("default");
  return <DropdownBookingCategory items={bookingCategories} selectedId={selected} onSelect={setSelected} />;
}`,...(R=(B=d.parameters)==null?void 0:B.docs)==null?void 0:R.source}}};var T,E,N;m.parameters={...m.parameters,docs:{...(T=m.parameters)==null?void 0:T.docs,source:{originalSource:`() => {
  const [selected, setSelected] = useState<string | undefined>();
  return <DropdownWM items={wmItems} selectedId={selected} onSelect={setSelected} />;
}`,...(N=(E=m.parameters)==null?void 0:E.docs)==null?void 0:N.source}}};var P,z,O;p.parameters={...p.parameters,docs:{...(P=p.parameters)==null?void 0:P.docs,source:{originalSource:`() => <DropdownTypeahead results={[{
  id: "1",
  type: "profile",
  label: "Ruby Alpha",
  matchedPart: "Ruby",
  subLabel: "ruby.alpha@profinda.com",
  onOpen: () => {}
}, {
  id: "2",
  type: "engagement",
  label: "Ruby banking audit",
  matchedPart: "Ruby",
  subLabel: "01 Mar 2024",
  onOpen: () => {}
}, {
  id: "3",
  type: "role",
  label: "Ruby developer",
  matchedPart: "Ruby",
  subLabel: "01 Mar 2024",
  onOpen: () => {}
}, {
  id: "4",
  type: "search",
  label: "Ruby developer",
  matchedPart: "Ruby"
}]} onSelect={id => console.log("selected", id)} onSeeAll={() => console.log("see all")} />`,...(O=(z=p.parameters)==null?void 0:z.docs)==null?void 0:O.source}}};var H,V,G;u.parameters={...u.parameters,docs:{...(H=u.parameters)==null?void 0:H.docs,source:{originalSource:`() => {
  const [singleSel, setSingleSel] = useState("1");
  const [multiSel, setMultiSel] = useState<string[]>([]);
  const [iconSel, setIconSel] = useState<IconName | undefined>("booking");
  const [catSel, setCatSel] = useState("default");
  const [wmSel, setWmSel] = useState<string | undefined>();
  return <div style={{
    display: "flex",
    gap: 24,
    flexWrap: "wrap",
    alignItems: "flex-start",
    padding: 24
  }}>
      <div>
        <div style={{
        fontFamily: "Mulish, sans-serif",
        fontSize: 11,
        color: "#8F9ED1",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        marginBottom: 8
      }}>Actions</div>
        <DropdownActions items={actionItems} onSelect={() => {}} />
      </div>
      <div>
        <div style={{
        fontFamily: "Mulish, sans-serif",
        fontSize: 11,
        color: "#8F9ED1",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        marginBottom: 8
      }}>Selection</div>
        <DropdownSelection items={selectionItems} selectedId={singleSel} onSelect={setSingleSel} />
      </div>
      <div>
        <div style={{
        fontFamily: "Mulish, sans-serif",
        fontSize: 11,
        color: "#8F9ED1",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        marginBottom: 8
      }}>Multi-selection</div>
        <DropdownMultiSelection items={multiItems} selectedIds={multiSel} onSelectionChange={setMultiSel} />
      </div>
      <div>
        <div style={{
        fontFamily: "Mulish, sans-serif",
        fontSize: 11,
        color: "#8F9ED1",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        marginBottom: 8
      }}>Icons</div>
        <DropdownIcons icons={iconNames} selectedIcon={iconSel} onSelect={setIconSel} />
      </div>
      <div>
        <div style={{
        fontFamily: "Mulish, sans-serif",
        fontSize: 11,
        color: "#8F9ED1",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        marginBottom: 8
      }}>Booking Category</div>
        <DropdownBookingCategory items={bookingCategories} selectedId={catSel} onSelect={setCatSel} />
      </div>
      <div>
        <div style={{
        fontFamily: "Mulish, sans-serif",
        fontSize: 11,
        color: "#8F9ED1",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        marginBottom: 8
      }}>Workforce Member</div>
        <DropdownWM items={wmItems} selectedId={wmSel} onSelect={setWmSel} />
      </div>
    </div>;
}`,...(G=(V=u.parameters)==null?void 0:V.docs)==null?void 0:G.source}}};const ye=["Actions","ActionsWithIcons","ActionsDoubleLine","Selection","MultiSelection","Icons","BookingCategory","WorkforceMember","Typeahead","AllVariants"];export{s as Actions,l as ActionsDoubleLine,i as ActionsWithIcons,u as AllVariants,d as BookingCategory,c as Icons,a as MultiSelection,r as Selection,p as Typeahead,m as WorkforceMember,ye as __namedExportsOrder,he as default};
