// Firebase adapter for BettingBoard. Bundled into public/bb-firebase.js by build.sh.
import {initializeApp} from 'firebase/app';
import {getAuth,onAuthStateChanged,signInWithPopup,GoogleAuthProvider,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut} from 'firebase/auth';
import {initializeFirestore,memoryLocalCache,doc,collection,onSnapshot,setDoc,updateDoc,deleteDoc,getDoc,FieldPath} from 'firebase/firestore';

// Firestore error codes -> the codes the page already understands.
function norm(e){
  var c=String((e&&e.code)||'').replace(/^firestore\//,'');
  var m={'permission-denied':'permission_denied','unauthenticated':'unauthenticated','not-found':'invalid_argument','invalid-argument':'invalid_argument','failed-precondition':'invalid_argument','resource-exhausted':'resource_exhausted','unavailable':'unavailable','deadline-exceeded':'unavailable'};
  return {code:m[c]||'unavailable',message:String((e&&e.message)||c||'error')};
}

window.BB_MAKE_BACKEND=function(cfg){
  var app=initializeApp(cfg);
  var auth=getAuth(app);
  var db=initializeFirestore(app,{localCache:memoryLocalCache()});
  function raw(s){return {id:s.id,exists:s.exists(),data:s.exists()?s.data():undefined,fromCache:!!s.metadata.fromCache,pending:!!s.metadata.hasPendingWrites};}
  function ref(p){return doc(db,p);}
  function fail(e){throw norm(e);}
  return {
    auth:{
      onChange:function(cb){
        return onAuthStateChanged(auth,function(u){
          cb(u?{uid:u.uid,email:u.email||'',verified:!!u.emailVerified,name:u.displayName||''}:null);
        },function(){cb(null);});
      },
      google:function(){
        var p=new GoogleAuthProvider();
        p.setCustomParameters({prompt:'select_account'});
        return signInWithPopup(auth,p).then(function(){});
      },
      email:function(email,pw,create){
        return (create?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,email,pw).then(function(){});
      },
      reset:function(email){return sendPasswordResetEmail(auth,email);},
      signOut:function(){return signOut(auth);}
    },
    fs:{
      get:function(p){return getDoc(ref(p)).then(raw,fail);},
      set:function(p,d){return setDoc(ref(p),d).catch(fail);},
      // pairs: [{p:['n','2026-12-10'],v:[...]}, ...]  (nested objects merge, anything else replaces the field)
      update:function(p,pairs){
        if(!pairs.length)return Promise.resolve();
        var args=[ref(p)];
        pairs.forEach(function(x){args.push(new FieldPath(...x.p),x.v);});
        return updateDoc.apply(null,args).catch(fail);
      },
      del:function(p){return deleteDoc(ref(p)).catch(fail);},
      watchDoc:function(p,next,err){
        return onSnapshot(ref(p),function(s){next(raw(s));},function(e){if(err)err(norm(e));});
      },
      watchCol:function(p,next,err){
        return onSnapshot(collection(db,p),function(s){
          next({docs:s.docs.map(raw),fromCache:!!s.metadata.fromCache,pending:!!s.metadata.hasPendingWrites});
        },function(e){if(err)err(norm(e));});
      }
    }
  };
};
