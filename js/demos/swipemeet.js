Site.registerDemo("swipemeet", function (root) {
  const { h } = Site;
  const guests = [
    ["Maya", "Hill House", "Happy to talk about CIS 1210 over dinner."],
    ["Jordan", "1920 Commons", "I just transferred. Anyone free for lunch?"],
    ["Priya", "Kings Court English House", "Brunch before Hack4Impact?"]
  ];
  const select = h("select", null, guests.map(([name,hall],i) => h("option",{value:String(i),text:name+" · "+hall})));
  const quote = h("blockquote");
  const date = h("input",{type:"datetime-local",required:true});
  const local = d => new Date(d - d.getTimezoneOffset()*60000).toISOString().slice(0,16);
  function suggest() {
    quote.textContent = guests[select.selectedIndex][2];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate()+1);
    tomorrow.setHours([18,12,11][select.selectedIndex],0);
    date.value = local(tomorrow);
  }
  select.onchange = suggest;
  const submit = h("button.d-btn.solid",{type:"submit",text:"Propose meal →"});
  const message = h("input",{type:"text",placeholder:"Want to grab lunch together?",maxlength:120});
  const steps = h("ol.meal-steps",null,["Choose a guest","Review request","Calendar"].map(text=>h("li",{text})));
  function step(index) {
    [...steps.children].forEach((item,i)=>item.toggleAttribute("aria-current",i===index));
  }
  const form = h("form.meal",null,h("h4",{text:"Share a guest swipe"}),h("label",null,"Guest and dining hall",select),quote,
    h("label",null,"Meal time (your local time)",date), h("label",null,"Your message (optional)",message),submit);
  const review = h("div.meal",{"aria-live":"polite"});
  function edit() {
    date.min = local(new Date());
    review.replaceChildren();
    step(0);
    form.hidden = false;
    select.focus({preventScroll:true});
  }
  let invite;
  form.onsubmit = e => {
    e.preventDefault();
    const [name,hall] = guests[select.selectedIndex];
    const start = new Date(date.value);
    step(1);
    form.hidden = true;
    const accept = h("button.d-btn.solid",{type:"button",text:"Accept as "+name,onclick:() => {
      step(2);
      const utc = d => d.toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";
      const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//SwipeMeet//Demo//EN","BEGIN:VEVENT",
        "UID:"+Date.now()+"@swipemeet.demo","DTSTAMP:"+utc(new Date()),"DTSTART:"+utc(start),
        "DTEND:"+utc(new Date(+start+3600000)),"SUMMARY:SwipeMeet demo meal with "+name,
        "LOCATION:"+hall,"END:VEVENT","END:VCALENDAR",""].join("\r\n");
      if (invite) URL.revokeObjectURL(invite);
      invite = URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));
      const link = h("a",{href:invite,download:"meal.ics",text:"Save calendar invite (.ics) ↓"});
      accept.replaceWith(h("strong",{text:"Meal confirmed"}),link);
      link.focus({preventScroll:true});
    }});
    review.replaceChildren(h("h4",{text:"You and "+name+" at "+hall}), h("blockquote",{text:message.value.trim() || "Let’s meet for a meal!"}),
      h("p",{text:start.toLocaleString()}),accept,h("button.d-btn",{type:"button",text:"Change plans",onclick:edit}));
    accept.focus({preventScroll:true});
  };
  date.min = local(new Date());
  root.append(steps,form,review);
  step(0);
  suggest();
  return {};
});
