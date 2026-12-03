---- MODULE Redirects ----
CONSTANTS Root, Subdomain, Outside, TrustServerAfterTap, MatchSite
VARIABLES blocked, current, last
vars == <<blocked, current, last>>

Hosts == {Root, Subdomain, Outside}
Sites == {Root, Outside}
Site(host) == IF host = Subdomain THEN Root ELSE host
Idle == [from |-> Root, to |-> Root, kind |-> "none", stopped |-> FALSE]

Init == /\ blocked = {}
        /\ current \in Hosts
        /\ last = Idle

SetRule(site) ==
    /\ blocked' = IF site \in blocked THEN blocked \ {site} ELSE blocked \cup {site}
    /\ last' = Idle
    /\ UNCHANGED current

Navigate(to, kind) ==
    LET sourceKey == IF MatchSite THEN Site(current) ELSE current
        automatic == kind = "script" \/
                     (kind = "server" /\ ~(TrustServerAfterTap /\ last.kind = "tap"))
        stopped == sourceKey \in blocked /\ Site(current) # Site(to) /\ automatic
    IN /\ last' = [from |-> current, to |-> to, kind |-> kind, stopped |-> stopped]
       /\ current' = IF stopped THEN current ELSE to
       /\ UNCHANGED blocked

OpenOnce ==
    /\ last.stopped
    /\ current' = last.to
    /\ last' = [last EXCEPT !.kind = "once", !.stopped = FALSE]
    /\ UNCHANGED blocked

Next == \/ \E s \in Sites : SetRule(s)
        \/ \E h \in Hosts, k \in {"tap", "script", "server"} : Navigate(h, k)
        \/ OpenOnce

Spec == Init /\ [][Next]_vars

AutomaticRedirectsBlocked ==
    (last.kind \in {"script", "server"} /\ Site(last.from) \in blocked /\ Site(last.from) # Site(last.to))
        => last.stopped

OtherNavigationKeepsItsRules ==
    (last.kind \in {"tap", "once"} \/ Site(last.from) \notin blocked \/ Site(last.from) = Site(last.to))
        => ~last.stopped

StoppedHopDoesNotAdvance == last.stopped => current = last.from
====
