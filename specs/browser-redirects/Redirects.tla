---- MODULE Redirects ----
CONSTANTS Root, Subdomain, Outside, TrustServerAfterTap, MatchSite
VARIABLES blocked, current, last, exceptions
vars == <<blocked, current, last, exceptions>>

Hosts == {Root, Subdomain, Outside}
Sites == {Root, Outside}
Site(host) == IF host = Subdomain THEN Root ELSE host
Idle == [from |-> Root, to |-> Root, kind |-> "none", stopped |-> FALSE]

Init == /\ blocked = {}
        /\ current \in Hosts
        /\ last = Idle
        /\ exceptions = {}

SetRule(site) ==
    /\ blocked' = IF site \in blocked THEN blocked \ {site} ELSE blocked \cup {site}
    /\ exceptions' = {pair \in exceptions : Site(pair[1]) \in blocked'}
    /\ last' = Idle
    /\ UNCHANGED current

Save(from, to) ==
    /\ Site(from) \in blocked
    /\ Site(from) # Site(to)
    /\ exceptions' = exceptions \cup {<<from, to>>}
    /\ last' = Idle
    /\ UNCHANGED <<blocked, current>>

Remove(from, to) ==
    /\ exceptions' = exceptions \ {<<from, to>>}
    /\ last' = Idle
    /\ UNCHANGED <<blocked, current>>

Navigate(to, kind) ==
    LET sourceKey == IF MatchSite THEN Site(current) ELSE current
        automatic == kind = "script" \/
                     (kind = "server" /\ ~(TrustServerAfterTap /\ last.kind = "tap"))
        stopped == sourceKey \in blocked /\ Site(current) # Site(to) /\ <<current, to>> \notin exceptions /\ automatic
    IN /\ last' = [from |-> current, to |-> to, kind |-> kind, stopped |-> stopped]
       /\ current' = IF stopped THEN current ELSE to
       /\ UNCHANGED <<blocked, exceptions>>

OpenOnce ==
    /\ last.stopped
    /\ current' = last.to
    /\ last' = [last EXCEPT !.kind = "once", !.stopped = FALSE]
    /\ UNCHANGED <<blocked, exceptions>>

Next == \/ \E s \in Sites : SetRule(s)
        \/ \E h \in Hosts, k \in {"tap", "script", "server"} : Navigate(h, k)
        \/ \E from, to \in Hosts: Save(from, to) \/ Remove(from, to)
        \/ OpenOnce

Spec == Init /\ [][Next]_vars

AutomaticRedirectsBlocked ==
    (last.kind \in {"script", "server"} /\ Site(last.from) \in blocked /\ Site(last.from) # Site(last.to)
        /\ <<last.from, last.to>> \notin exceptions)
        => last.stopped

OtherNavigationKeepsItsRules ==
    (last.kind \in {"tap", "once"} \/ Site(last.from) \notin blocked \/ Site(last.from) = Site(last.to)
        \/ <<last.from, last.to>> \in exceptions)
        => ~last.stopped

StoppedHopDoesNotAdvance == last.stopped => current = last.from
ExceptionsBelongToBlockedSites ==
    \A pair \in exceptions: Site(pair[1]) \in blocked /\ Site(pair[1]) # Site(pair[2])
====
