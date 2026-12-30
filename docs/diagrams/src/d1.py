from lib import *
d=D(900,588,"overview","How flow works","Four steps from an idea to merged code: flow-setup asks once how you work, flow-backlog turns ideas into tasks, flow-work builds one task with you, and you review and merge the pull request; comments on it go back to flow-work, and then the next task starts. What flow-setup learned about the project is reused by the other skills. flow-quick makes small changes without those steps; flow-status and flow-before-after help along the way.")
d.header("HOW FLOW WORKS","From an idea to merged code, one task at a time")
W,H,GAP,Y=192,182,24,104
def step(i,title,who,lines,you=None,main=False):
    x=30+i*(W+GAP)
    d.box(x,Y,W,H,"",stroke=ACC if main else INK,fill=ACT if main else "#fff",sw=1.6 if main else 1.2)
    d.front.append(f'<circle cx="{x+24}" cy="{Y+26}" r="12" fill="{INK}"/>')
    d.text(x+24,Y+30.5,str(i+1),12,700,"#fff")
    d.text(x+44,Y+31,title,15,700,INK,"start")
    d.text(x+14,Y+60,who,11,600,LNK if who.startswith("flow-") else MUT,"start",mono=True)
    for k,l in enumerate(lines): d.text(x+14,Y+84+k*17,l,12,400,MUT,"start")
    if you: d.chip(x+14,Y+H-32,W-28,you,h=19)
    return x+W/2
c1=step(0,"Set up","flow-setup",["Only once per project.","It asks how you work","and remembers it."],"YOU ANSWER")
c2=step(1,"Plan","flow-backlog",["Tell it your ideas.","It writes them as clear","tasks. No code yet."],"YOU APPROVE THE TASKS")
c3=step(2,"Build","flow-work",["Takes one task: plan,","tests, code and review.","Opens a pull request."],"YOU APPROVE THE PLAN",main=True)
c4=step(3,"Merge","pull request",["See what changed, before","and after. Any comments?","Run flow-work again."],"YOU REVIEW AND MERGE")
for i in range(3):
    x=30+i*(W+GAP)+W
    d.path([(x,Y+H/2),(x+GAP,Y+H/2)])
d.path([(c4,Y),(c4,80),(c3,80),(c3,Y)],dash=True);d.label((c3+c4)/2,83,"NEXT TASK")
d.path([(c4,Y+H),(c4,314),(c3+44,314),(c3+44,Y+H)],dash=True);d.label((c3+44+c4)/2,317,"COMMENTS ON IT")
# what flow remembers
MY=340
d.box(30,MY,840,72,"")
d.text(450,MY+28,"What flow remembers about your project",14,700)
d.text(450,MY+51,"where your tasks live  ·  how you name branches  ·  how to run the tests  ·  which AI models to use",12,400,MUT)
d.path([(c1,Y+H),(c1,MY)]);d.label(c1+10,317,"SAVES YOUR ANSWERS","start")
for c in (c2,c3): d.path([(c,MY),(c,Y+H)],LNK,mk="l")
d.label(c2+10,317,"SO IT NEVER ASKS TWICE","start")
# helpers
HY=440
def helper(i,q,who,l1,l2):
    x=30+i*286
    d.box(x,HY,268,92,"",dash=True)
    d.text(x+14,HY+24,q,13,700,INK,"start")
    d.text(x+14,HY+42,who,11,600,LNK,"start",mono=True)
    d.text(x+14,HY+62,l1,12,400,MUT,"start")
    d.text(x+14,HY+78,l2,12,400,MUT,"start")
helper(0,"Just a small change?","flow-quick","A text, a colour, a button: done","at once. You decide only at the end.")
helper(1,"Where did I leave off?","flow-status","Lists your open tasks and how","to continue each one.")
helper(2,"What did this change?","flow-before-after","Puts screens or API responses","side by side in step 4.")
d.chip(30,555,40,"YOU",h=15);d.text(78,566,"your decision: flow stops and waits for you",11,400,MUT,"start")
d.text(870,566,"blue: the skill that does it",11,400,LNK,"end")
d.save()
