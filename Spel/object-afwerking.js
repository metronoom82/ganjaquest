/* World-object polish. No gameplay actions, save writes, new timers or asset edits. */
(()=>{'use strict';if(document.getElementById('objectAfwerking'))return;const css=document.createElement('style');css.id='objectAfwerking';css.textContent=`
/* Invisible world hotspots only. Named map/action buttons remain visibly labelled. */
body .scene .world-target:not(.map-target),body .scene .world-target:not(.map-target):hover,
body .scene .event-target:not(.named),body .scene .event-target:not(.named):hover,
body .scene .train-dialogue-target,body .scene .train-dialogue-target:hover,
body .scene .park-action-target,body .scene .park-action-target:hover,
body .scene #homeComputerProp,body .scene #homeComputerProp:hover{
 background:transparent!important;border-color:transparent!important;outline:none!important;box-shadow:none!important
}
body .scene .world-target:not(.map-target)>span,
body .scene .event-target:not(.named)>span,
body .scene .train-dialogue-target>span,
body .scene .park-action-target>small,
body .scene #homeComputerProp>span,
body .scene :is(#homeRitualTarget,#cafeRitualTarget,#campingRitualTarget,#raveRitualTarget,#trainRitualTarget,#metalRitualTarget,#skateRitualTarget)>span{display:none!important}
body .scene :is(#homeRitualTarget,#cafeRitualTarget,#campingRitualTarget,#raveRitualTarget,#trainRitualTarget,#metalRitualTarget,#skateRitualTarget):hover:not(:focus-visible){outline:none!important;background:transparent!important}
body .scene .world-target:not(.map-target):focus-visible,
body .scene .event-target:not(.named):focus-visible,
body .scene .train-dialogue-target:focus-visible,
body .scene .park-action-target:focus-visible,
body .scene #homeComputerProp:focus-visible{
 outline:1px dotted #e6c782!important;outline-offset:2px
}
/* Smaller room props must win over the door hitbox when cover-cropping
   pushes its clamped bounds over them. No artwork or layout changes. */
body .scene .world-target:is([data-world-target="photo"],[data-world-target="photo-info"],[data-world-target="flyer"],[data-world-target="route"]){z-index:4}
/* A real image can change colour without colouring the rectangular click area. */
body .scene :is(.world-target:not(.map-target),.event-target:not(.named),.park-action-target,.train-dialogue-target):hover>:is(img,canvas,svg){filter:brightness(1.07) saturate(1.04)}
/* The flyer hotspot already follows the exact approved four-corner projection. */
body .scene .world-target:is([data-world-target="flyer"],[data-world-target="route"])::after{
 content:'';position:absolute;inset:0;pointer-events:none;opacity:0;backdrop-filter:brightness(1.07) saturate(1.04);-webkit-backdrop-filter:brightness(1.07) saturate(1.04);clip-path:polygon(1% 1%,99% 1%,99% 99%,1% 99%)
}
body .scene .world-target:is([data-world-target="flyer"],[data-world-target="route"]):hover::after{opacity:1}
/* Baked computer art: illuminate just the physical monitor screen, not its hitbox. */
body .scene #homeComputerProp::after{
 content:'';position:absolute;inset:0;pointer-events:none;opacity:0;backdrop-filter:brightness(1.07) saturate(1.04);-webkit-backdrop-filter:brightness(1.07) saturate(1.04);clip-path:polygon(24% 16%,64% 16%,64% 54%,24% 54%)
}
body .scene #homeComputerProp:hover::after{opacity:1}
/* Baked room door: bounded to the door leaf; never applied to doors in other scenes. */
body .scene:has(#roomPhotoPrint:not([hidden])) .world-target[data-world-target="door"]::after{
 content:'';position:absolute;inset:0;pointer-events:none;opacity:0;backdrop-filter:brightness(1.055) saturate(1.025);-webkit-backdrop-filter:brightness(1.055) saturate(1.025);clip-path:polygon(5% 3%,98% 3%,98% 85%,5% 85%)
}
body .scene:has(#roomPhotoPrint:not([hidden])) .world-target[data-world-target="door"]:hover::after{opacity:1}
`;document.head.append(css);})();
